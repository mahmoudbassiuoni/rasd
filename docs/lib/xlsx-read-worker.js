/* Rasd: reads an imported Excel file in a separate worker, so a malformed or
   malicious file can't pollute the app's objects or freeze the screen
   (SheetJS 0.18.5 reading issues GHSA-4r6h-8v6p-xvw6 / GHSA-5pgg-2g8v-p4x9).
   The worker only sends back plain text rows and is thrown away after each file. */
importScripts('xlsx.full.min.js');
onmessage = (e) => {
  try {
    const wb = XLSX.read(e.data, { type: 'array' });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false })
      .map(r => Array.isArray(r) ? r.map(c => String(c == null ? '' : c)) : []);
    postMessage({ ok: true, rows: JSON.parse(JSON.stringify(rows)) });
  } catch (err) {
    postMessage({ ok: false });
  }
};
