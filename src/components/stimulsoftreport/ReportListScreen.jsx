// src/screens/ReportListScreen.jsx
//
// Left: company folders (searchable). Right: report templates in the selected folder.
// Clicking a report navigates to your ReportViewerScreen route.
// Includes a download button and an edit button for directly opening templates in the designer/editor.
//
// Requires react-router-dom v6.

import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { API_BASE_URL, getCompanies, getReports } from './reportsApi';
import './ReportListScreen.css';

const idle = { status: 'idle', data: [], error: null };

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

const describeError = (err) =>
  err instanceof TypeError
    ? `Can't reach the Reports API at ${API_BASE_URL}. Check that it is running and that its CORS setting allows this site.`
    : err.message;

function FolderIcon({ open }) {
  return (
    <svg className="rls-icon" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <path
        d="M2 5.5A1.5 1.5 0 0 1 3.5 4h4.2l1.8 2h7A1.5 1.5 0 0 1 18 7.5v7a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 2 14.5v-9Z"
        fill={open ? 'currentColor' : 'none'}
        fillOpacity={open ? 0.22 : 0}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DocIcon() {
  return (
    <svg className="rls-icon" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <path
        d="M5 2.5h6.5L15 6v11a.5.5 0 0 1-.5.5H5a.5.5 0 0 1-.5-.5V3a.5.5 0 0 1 .5-.5Zm6.5 0V6H15"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg className="rls-icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <path
        d="M10 3v10m0 0l-3.5-3.5M10 13l3.5-3.5M4 16.5h12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg className="rls-icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <path
        d="M13.5 3.5l3 3L6.5 16.5H3.5v-3L13.5 3.5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * @param {string}  viewerRoute      Route of your ReportViewerScreen (default "/report-viewer-screen")
 * @param {string}  editorRoute      Route of your ReportEditorScreen (default "/report-editor-screen")
 * @param {boolean} includeMetadata  Read the report alias from inside each .mrt (slower)
 */
export default function ReportListScreen({
  viewerRoute = '/report-viewer-screen',
  editorRoute = '/report-editor-screen',
  includeMetadata = false,
}) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // The selected company lives in the URL (?company=...), so Back from the viewer returns here.
  const selectedCompany = searchParams.get('company');

  const [companies, setCompanies] = useState({ ...idle, status: 'loading' });
  const [reports, setReports] = useState(idle);
  const [companyFilter, setCompanyFilter] = useState('');
  const [reportFilter, setReportFilter] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  // Load company folders
  useEffect(() => {
    const controller = new AbortController();
    setCompanies((prev) => ({ ...prev, status: 'loading', error: null }));

    getCompanies(controller.signal)
      .then((data) => setCompanies({ status: 'ready', data, error: null }))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setCompanies({ status: 'error', data: [], error: describeError(err) });
      });

    return () => controller.abort();
  }, [reloadKey]);

  // Load reports of the selected company
  useEffect(() => {
    if (!selectedCompany) {
      setReports(idle);
      return undefined;
    }

    const controller = new AbortController();
    setReports({ status: 'loading', data: [], error: null });

    getReports(selectedCompany, { includeMetadata, signal: controller.signal })
      .then((data) => setReports({ status: 'ready', data, error: null }))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setReports({ status: 'error', data: [], error: describeError(err) });
      });

    return () => controller.abort();
  }, [selectedCompany, includeMetadata, reloadKey]);

  const visibleCompanies = useMemo(() => {
    const term = companyFilter.trim().toLowerCase();
    return term ? companies.data.filter((c) => c.code.toLowerCase().includes(term)) : companies.data;
  }, [companies.data, companyFilter]);

  // Reports grouped by their sub-folder inside the company folder
  const groups = useMemo(() => {
    const term = reportFilter.trim().toLowerCase();
    const matches = reports.data.filter((r) =>
      term
        ? `${r.fileName} ${r.alias || ''} ${r.reportName || ''}`.toLowerCase().includes(term)
        : true
    );
    const byFolder = new Map();
    matches.forEach((r) => {
      const key = r.folder || '';
      if (!byFolder.has(key)) byFolder.set(key, []);
      byFolder.get(key).push(r);
    });
    return [...byFolder.entries()];
  }, [reports.data, reportFilter]);

  const selectCompany = (code) => {
    setReportFilter('');
    setSearchParams({ company: code }, { replace: true });
  };

  const openReport = (report) => {
    const params = new URLSearchParams({ company: selectedCompany, path: report.relativePath });
    navigate(`${viewerRoute}?${params.toString()}`, {
      state: { companyCode: selectedCompany, report },
    });
  };

  const editReport = (e, report) => {
    e.stopPropagation(); // Prevents opening viewer route
    const params = new URLSearchParams({ company: selectedCompany, path: report.relativePath });
    navigate(`${editorRoute}?${params.toString()}`, {
      state: { companyCode: selectedCompany, report },
    });
  };

  const downloadReport = (e, report) => {
    e.stopPropagation(); // Prevents opening viewer route
    const downloadUrl = `${API_BASE_URL}/Reports/${selectedCompany}/${report.relativePath}`;

    fetch(downloadUrl)
      .then((res) => res.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = report.fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      })
      .catch((err) => console.error('Download failed:', err));
  };


  useEffect(()=>{

    const COMPANY_CODE = localStorage.getItem("companyCode");
    setSearchParams({ company: COMPANY_CODE }, { replace: true });

  },[])
  return (
    <section className="rls">
      <header className="rls-head">
        <h1>Report templates</h1>
        <button type="button" className="rls-btn" onClick={() => setReloadKey((k) => k + 1)}>
          Refresh
        </button>
      </header>

      <div className="rls-body">
        {/* ------------------------------------------------ companies */}
      

        {/* --------------------------------------------------- reports */}
        <div className="rls-pane rls-reports" aria-live="polite">
          {!selectedCompany && (
            <p className="rls-note rls-placeholder">Choose a company to see its report templates.</p>
          )}

          {selectedCompany && (
            <>
              <div className="rls-pane-top rls-reports-top">
                <h2 className="rls-title">{selectedCompany}</h2>
                <input
                  type="search"
                  className="rls-input"
                  placeholder="Search reports"
                  aria-label="Search reports"
                  value={reportFilter}
                  onChange={(e) => setReportFilter(e.target.value)}
                />
              </div>

              <div className="rls-scroll">
                {reports.status === 'loading' && <p className="rls-note">Loading reports…</p>}

                {reports.status === 'error' && (
                  <p className="rls-note rls-error" role="alert">
                    Couldn’t load reports for {selectedCompany}. {reports.error}
                  </p>
                )}

                {reports.status === 'ready' && reports.data.length === 0 && (
                  <p className="rls-note">This folder has no .mrt templates yet.</p>
                )}

                {reports.status === 'ready' && reports.data.length > 0 && groups.length === 0 && (
                  <p className="rls-note">No report matches “{reportFilter}”.</p>
                )}

                {groups.map(([folder, items]) => (
                  <div key={folder || '(root)'} className="rls-group">
                    {folder && <h3 className="rls-group-title">{folder}</h3>}
                    <ul className="rls-list">
                      {items.map((r) => (
                        <li key={r.relativePath}>
                          <button type="button" className="rls-row rls-report" onClick={() => openReport(r)}>
                            <DocIcon />
                            <span className="rls-grow rls-names">
                              <span className="rls-ellipsis rls-report-name">{r.alias || r.name}</span>
                              {r.alias && r.alias !== r.name && (
                                <span className="rls-ellipsis rls-sub">{r.fileName}</span>
                              )}
                            </span>
                            <span className="rls-meta rls-size">{formatSize(r.sizeBytes)}</span>
                            <span className="rls-meta" title={new Date(r.lastModifiedUtc).toLocaleString()}>
                              {formatDate(r.lastModifiedUtc)}
                            </span>
                            <div className="rls-actions">
                              <button
                                type="button"
                                className="rls-btn rls-action-btn"
                                title="Edit in Designer"
                                aria-label={`Edit ${r.fileName}`}
                                onClick={(e) => editReport(e, r)}
                              >
                                <EditIcon />
                              </button>
                              <button
                                type="button"
                                className="rls-btn rls-action-btn"
                                title="Download template"
                                aria-label={`Download ${r.fileName}`}
                                onClick={(e) => downloadReport(e, r)}
                              >
                                <DownloadIcon />
                              </button>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}