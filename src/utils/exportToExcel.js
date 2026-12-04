import * as XLSX from 'xlsx';

/**
 * Export rows to an .xlsx file.
 *
 * @param {Object}   opts
 * @param {Array}    opts.rows       Array of objects (e.g. leads)
 * @param {Array}    opts.columns    [{ header: 'Lead ID', value: (row) => row.id }, ...]
 * @param {string}   opts.fileName   File name without extension
 * @param {string}   [opts.sheetName='Sheet1']
 */
export function exportToExcel({ rows, columns, fileName, sheetName = 'Sheet1' }) {
  const headers = columns.map((c) => c.header);

  const data = rows.map((row) => {
    const out = {};
    columns.forEach((c) => {
      const v = c.value(row);
      out[c.header] = v === undefined || v === null ? '' : v;
    });
    return out;
  });

  const worksheet = XLSX.utils.json_to_sheet(data, { header: headers });

  // Auto-size columns (capped at 50 characters wide)
  worksheet['!cols'] = headers.map((h) => ({
    wch: Math.min(
      Math.max(h.length, ...data.map((d) => String(d[h]).length)) + 2,
      50
    ),
  }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));

  const stamp = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(workbook, `${fileName}_${stamp}.xlsx`);
}