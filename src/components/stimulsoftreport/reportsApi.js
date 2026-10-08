// src/api/reportsApi.js
//
// Thin client for the ReportsApi (.NET) project.
// Change API_BASE_URL to your server address when you deploy,
// e.g. "https://yourserver" or "https://yourserver/ReportsApi" (IIS sub-application).

//export const API_BASE_URL = 'http://localhost:5000';
export const API_BASE_URL = 'https://cubixweberp.com:408';

// Only needed if you set "ApiKey" in the API's appsettings.json.
// Note: a key placed in browser code is visible to every user of the page.
const API_KEY = '';

async function request(path, signal) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    signal,
    headers: API_KEY ? { 'X-Api-Key': API_KEY } : undefined,
  });

  if (!response.ok) {
    let detail = '';
    try {
      const body = await response.json();
      detail = body.detail || body.error || '';
    } catch {
      // response had no JSON body
    }
    throw new Error(detail || `Request failed (HTTP ${response.status})`);
  }

  return response.json();
}

/** -> [{ code: "sunrisedxb", reportCount: 3 }, ...] */
export function getCompanies(signal) {
  return request('/api/reports/companies', signal);
}

/**
 * -> [{ name, fileName, relativePath, folder, sizeBytes, lastModifiedUtc, alias, reportName }, ...]
 * includeMetadata=true also reads alias/reportName from inside each .mrt (slower).
 */
export async function getReports(companyCode, { includeMetadata = false, signal } = {}) {
  const query = includeMetadata ? '?includeMetadata=true' : '';
  const data = await request(`/api/reports/${encodeURIComponent(companyCode)}${query}`, signal);
  return data.reports;
}

/**
 * Full URL of a template file, e.g. for Stimulsoft:
 *   report.loadFile(getReportFileUrl('sunrisedxb', 'Sales/Invoice.mrt'))
 */
export function getReportFileUrl(companyCode, relativePath) {
  const encodedPath = relativePath.split('/').map(encodeURIComponent).join('/');
  return `${API_BASE_URL}/api/reports/${encodeURIComponent(companyCode)}/file/${encodedPath}`;
}
