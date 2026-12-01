(() => {
  'use strict';
  const content = document.getElementById('source-content');
  const size = document.getElementById('file-size');
  const status = document.getElementById('file-status');
  const editor = document.getElementById('file-editor');
  const copy = document.getElementById('copy-source');
  if (!content) return;
  fetch('code.py').then((response) => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.text(); }).then((text) => {
    if (!text.length) {
      content.textContent = 'No source yet — the file is intentionally empty.';
      if (size) size.textContent = '0 bytes · 0 lines';
      if (status) status.textContent = 'Confirmed: bundled code.py contains zero bytes.';
      if (copy) copy.disabled = true;
      return;
    }
    if (size) size.textContent = `${new Blob([text]).size.toLocaleString()} bytes · ${text.split('\n').length} lines`;
    if (status) status.textContent = 'Loaded as plain text only. This site does not execute Python.';
    if (editor) {
      editor.replaceChildren();
      text.split('\n').forEach((line, index) => {
        const row = document.createElement('div'); row.className = 'code-line';
        const number = document.createElement('span'); number.className = 'line-no'; number.textContent = String(index + 1);
        const code = document.createElement('code'); code.textContent = line || ' ';
        row.append(number, code); editor.append(row);
      });
    }
    if (copy) { copy.disabled = false; copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(text); if (status) status.textContent = 'Source copied to clipboard.'; } catch (_) { if (status) status.textContent = 'Copy unavailable; use the download link.'; } }); }
  }).catch((error) => { content.textContent = 'Could not load code.py. Serve this site over HTTP, or use the download link.'; if (size) size.textContent = 'source unavailable'; if (status) status.textContent = `File fetch failed: ${error.message}`; if (copy) copy.disabled = true; });
})();
