/**
 * Exports an array of plain objects to a downloadable CSV file.
 */
export function exportToCsv(filename, rows, columns) {
  const cols = columns || (rows[0] ? Object.keys(rows[0]).map((k) => ({ key: k, label: k })) : []);
  const header = cols.map((c) => `"${String(c.label).replace(/"/g, '""')}"`).join(',');
  const body = rows
    .map((row) =>
      cols
        .map((c) => {
          const val = row[c.key] ?? '';
          const str = Array.isArray(val) ? val.join('; ') : String(val);
          return `"${str.replace(/"/g, '""')}"`;
        })
        .join(','),
    )
    .join('\n');

  const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
