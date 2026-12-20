// CSV export helpers (used by the Internet Banking transaction and statement pages).

function escapeCell(value) {
  const text = String(value ?? '');
  // Cells containing commas, quotes or new lines must be wrapped in quotes.
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/** Converts an array of rows (arrays) into CSV text. */
export function toCsv(headers, rows) {
  const lines = [headers, ...rows].map((row) => row.map(escapeCell).join(','));
  return lines.join('\n');
}

/** Starts a browser download of the given CSV text. */
export function downloadCsv(filename, csvText) {
  // "﻿" (BOM) helps spreadsheet programs open UTF-8 characters such as "ë" correctly.
  const blob = new Blob(['﻿' + csvText], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
