// Utility helper to export/import CSV mimicking Excel files.
export function exportToCSV(data: any[], filename: string, headers: string[]) {
  const keys = Object.keys(data[0] || {});
  
  // Create CSV rows
  const csvContent = [
    headers.join(','), // Header row
    ...data.map(row => 
      keys.map(key => {
        let val = row[key];
        if (val === null || val === undefined) val = '';
        // Escape quotes
        let str = String(val).replace(/"/g, '""');
        if (str.includes(',') || str.includes('\n') || str.includes('"')) {
          str = `"${str}"`;
        }
        return str;
      }).join(',')
    )
  ].join('\n');

  // Trigger download
  const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export function exportToExcel(data: any[], filename: string, headers: string[]) {
  const keys = Object.keys(data[0] || {});
  
  // Create HTML table structure for Excel
  let html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">`;
  html += `<head><meta charset="utf-8" /><style>table { border-collapse: collapse; font-family: Arial, sans-serif; } th { background-color: #1e3a8a; color: #ffffff; font-weight: bold; } th, td { border: 1px solid #cccccc; padding: 8px; text-align: left; }</style></head>`;
  html += `<body><h2>${filename.replace(/_/g, ' ')}</h2><table>`;
  
  // Headers
  html += `<thead><tr>`;
  headers.forEach(header => {
    html += `<th>${header}</th>`;
  });
  html += `</tr></thead>`;
  
  // Rows
  html += `<tbody>`;
  data.forEach(row => {
    html += `<tr>`;
    keys.forEach(key => {
      let val = row[key];
      if (val === null || val === undefined) val = '';
      html += `<td>${String(val)}</td>`;
    });
    html += `</tr>`;
  });
  html += `</tbody></table></body></html>`;

  const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.xls`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export function parseCSV(text: string): any[] {
  const lines = text.split(/\r?\n/);
  if (lines.length <= 1) return [];

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const result: any[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Simple split by comma ignoring commas inside quotes
    const row: string[] = [];
    let insideQuote = false;
    let currentField = '';

    for (let c = 0; c < line.length; c++) {
      const char = line[c];
      if (char === '"') {
        insideQuote = !insideQuote;
      } else if (char === ',' && !insideQuote) {
        row.push(currentField.trim().replace(/^"|"$/g, ''));
        currentField = '';
      } else {
        currentField += char;
      }
    }
    row.push(currentField.trim().replace(/^"|"$/g, ''));

    if (row.length === headers.length) {
      const obj: any = {};
      headers.forEach((header, index) => {
        const key = mapCSVHeaderToField(header);
        obj[key] = row[index];
      });
      result.push(obj);
    }
  }

  return result;
}

function mapCSVHeaderToField(header: string): string {
  const h = header.toLowerCase();
  if (h.includes('nomor') || h.includes('no')) return 'nomor';
  if (h.includes('nama juri') || h === 'nama') return 'nama';
  if (h.includes('sekolah')) return 'sekolah';
  if (h.includes('gender') || h.includes('jenis kelamin') || h === 'jk') return 'gender';
  if (h.includes('kecamatan')) return 'kecamatan';
  if (h.includes('cabang') || h.includes('lomba')) return 'cabangLomba';
  if (h.includes('pendamping')) return 'pendamping';
  if (h.includes('nip')) return 'nip';
  if (h.includes('instansi') || h.includes('asal')) return 'instansi';
  if (h.includes('hp') || h.includes('telepon')) return 'hp';
  if (h.includes('username')) return 'username';
  if (h.includes('password')) return 'password';
  return header;
}
