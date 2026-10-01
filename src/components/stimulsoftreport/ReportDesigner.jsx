// src/components/ReportDesigner.jsx
//
// Full report designer screen for React, built on stimulsoft-reports-js (v2026.x).
// Everything runs in the browser. Styles are bundled inside the Stimulsoft
// scripts, so there is no CSS file to import.

import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Stimulsoft } from "stimulsoft-reports-js/Scripts/stimulsoft.designer";
import { API_BASE_URL } from "./reportsApi";

// Without a license key the designer runs in trial mode with a watermark.
Stimulsoft.Base.StiLicense.key =
  "6vJhGtLLLz2GNviWmUTrhSqnOItdDwjBylQzQcAOiHnnuSa/itHG9ZffWfyXrK+edVz53z6byzBGGssJBg6eEdkDX0" +
  "BbOscqUNlZtwtGeTlf4fRHCK7WHgUp5Yj3V5ByQTYPru6CRj0JjcUIBkNNAY2RV8SMXU9KAnRTepgLUsTg/xh73Av7" +
  "GIJLitrXQvN3U0+6ZT5xEnJhz+UsaFByuVeW03x79B/+KSXTtlH5SdTRjuCs7YUSHa9F3tg+cpl1dZkV2I6mEG4dTc" +
  "MQJqlmSpyy283h+RYb9uX6ekeW4Vcx8O+vdc8fzIAD9dbseectGyntv7H+Z/LbMH5zw8Dg/JZCdGWRozSAuUPSdKUY" +
  "sjwJh84z3gtnyxIzl0HBgyv3aEsf8NUSelXvs15rMF0+DBnOl4F332Ln402s4XSuc9E+fYZ0YHD1QZK3CBpJJv2vvy" +
  "LJnj6/UaYUJXL14PjVs/7IQ3ViBlpxTivAXx35aTq6v4nNbjfetHEYeht6UhVAKSvmamVown/uYnZ7tkHzVCn+y85Z" +
  "Zv2u+PnuHuq3lUmJfLgvvjl4Y9iwGlxUADYk";

const HOST_ID = "stimulsoft-designer-host";

// Height of the screen below your app header. Adjust to match your layout.
const SCREEN_HEIGHT = "calc(100vh - 96px)";

// Register your API data so it shows up in the designer's Dictionary panel.
function registerData(report, dataSources) {
  if (!report || !dataSources) return;

  const tables = Object.fromEntries(
    Object.entries(dataSources).filter(([, rows]) => Array.isArray(rows))
  );
  if (Object.keys(tables).length === 0) return;

  const dataSet = new Stimulsoft.System.Data.DataSet("Data");
  dataSet.readJson(tables);
  report.regData("Data", "Data", dataSet);
  report.dictionary.synchronize();
}

// Designer events pass a callback that must be called when you finish handling.
const finish = (args, callback) => (callback || args?.callback)?.();

export function ReportDesigner({ templateUrl, dataSources, onSave, onExit }) {
  const hostRef = useRef(null);

  // Keep the latest props in a ref. The designer is created once per template
  // and never rebuilt when data or callbacks change.
  const latest = useRef({});
  latest.current = { dataSources, onSave, onExit };

  useEffect(() => {
    const options = new Stimulsoft.Designer.StiDesignerOptions();
    options.appearance.fullScreenMode = false; // stay inside your page layout
    options.appearance.theme =
      Stimulsoft.Designer.StiDesignerTheme.Office2022LightGrayTeal;
    options.width = "100%";
    options.height = "100%";

    const designer = new Stimulsoft.Designer.StiDesigner(
      options,
      "StiDesigner",
      false
    );

    // Open an existing template, or start with a blank report
    const report = new Stimulsoft.Report.StiReport();
    if (templateUrl) report.loadFile(templateUrl);
    registerData(report, latest.current.dataSources);
    designer.report = report;

    // "New report" inside the designer: attach the data again
    designer.onCreateReport = (args, callback) => {
      registerData(args.report, latest.current.dataSources);
      finish(args, callback);
    };

    // Save / Save as
    const handleSave = (args, callback) => {
      const json = args.report.saveToJsonString(); // the .mrt template content
      latest.current.onSave?.({
        json,
        fileName: args.fileName,
        isNewReport: args.isNewReport,
      });
      finish(args, callback);
    };
    designer.onSaveReport = handleSave;
    designer.onSaveAsReport = handleSave;

    designer.onExit = () => latest.current.onExit?.();

    designer.renderHtml(HOST_ID);

    // React 18 StrictMode mounts effects twice in dev: clear the old designer
    return () => {
      if (hostRef.current) hostRef.current.innerHTML = "";
    };
  }, [templateUrl]);

  return (
    <div
      id={HOST_ID}
      ref={hostRef}
      style={{ width: "100%", height: "100%" }}
    />
  );
}

// Fallback download helper if save to server is disabled or fails
function downloadMrt(json, fileName) {
  const name = fileName || "report";
  const blob = new Blob([json], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = /\.mrt$/i.test(name) ? name : `${name}.mrt`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function ReportDesignerScreen({ dataSources }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("");

  const company = searchParams.get("company");
  const path = searchParams.get("path");

  const templateUrl =
    company && path ? `${API_BASE_URL}/Reports/${company}/${path}` : null;

  const handleSave = async ({ json, fileName }) => {
    setStatus("Saving template...");

    if (company && path) {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/reports/${company}/${path}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: json,
          }
        );

        if (response.ok) {
          setStatus(`Successfully saved ${path} to server`);
          return;
        }
      } catch (err) {
        console.error("Failed to save report to server:", err);
      }
    }

    downloadMrt(json, fileName || path);
    setStatus(`Saved ${fileName || path || "report"} to downloads`);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        width: "100vw",
        overflow: "hidden",
        boxSizing: "border-box",
        padding: "12px 16px",
        background: "#f8fafc",
      }}
    >
      {/* Top Header Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingBottom: 10,
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={{
              padding: "6px 12px",
              fontSize: 13,
              fontWeight: 500,
              background: "#e2e8f0",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            ← Back
          </button>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0f172a" }}>
            Report designer {company && path ? `— ${company} / ${path}` : ""}
          </h2>
        </div>

        {status && (
          <span style={{ fontSize: 13, color: "#0284c7", fontWeight: 500 }} role="status">
            {status}
          </span>
        )}
      </div>

      {/* Designer Container */}
      <div
        style={{
          flex: "1 1 0%",
          minHeight: 0,
          width: "100%",
          border: "1px solid #cbd5e1",
          borderRadius: 8,
          overflow: "hidden",
          background: "#fff",
        }}
      >
        <ReportDesigner
          key={templateUrl}
          templateUrl={templateUrl}
          dataSources={dataSources}
          onSave={handleSave}
          onExit={() => navigate(-1)}
        />
      </div>
    </div>
  );
}