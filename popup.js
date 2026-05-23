// popup.js — Decode It UI controller

(function () {
  const inputEl    = document.getElementById('inputText');
  const decodeBtn  = document.getElementById('decodeBtn');
  const encodeBtn  = document.getElementById('encodeBtn');
  const clearBtn   = document.getElementById('clearBtn');
  const resultsEl  = document.getElementById('results');
  const emptyState = document.getElementById('emptyState');
  const pills      = document.querySelectorAll('.pill');

  let activeMode = 'base64';

  // ── Pills ────────────────────────────────────────────────

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeMode = pill.dataset.mode;
    });
  });

  // ── Clear ────────────────────────────────────────────────

  inputEl.addEventListener('input', () => {
    clearBtn.classList.toggle('visible', inputEl.value.length > 0);
  });

  clearBtn.addEventListener('click', () => {
    inputEl.value = '';
    clearBtn.classList.remove('visible');
    showEmpty();
    inputEl.focus();
  });

  // ── Shortcuts: Ctrl/Cmd+Enter = Decode, Ctrl/Cmd+Shift+Enter = Encode ───

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      if (e.shiftKey) runEncode();
      else runDecode();
    }
  });

  decodeBtn.addEventListener('click', runDecode);
  encodeBtn.addEventListener('click', runEncode);

  // ── Decode ───────────────────────────────────────────────

  function runDecode() {
    const raw = inputEl.value.trim();
    if (!raw) { showError('Paste something to decode first.'); return; }

    try {
      let decoded;
      if      (activeMode === 'unicode') decoded = Decoder.decodeUnicode(raw);
      else if (activeMode === 'base64')  decoded = Decoder.decodeBase64(raw);
      else if (activeMode === 'url')     decoded = Decoder.decodeURLEncoded(raw);

      if (decoded === raw) {
        renderNoChange();
      } else {
        render([{ type: activeMode, label: labelFor(activeMode), value: decoded }], 'decode');
      }
    } catch (e) {
      showError(e.message);
    }
  }

  // ── Encode ───────────────────────────────────────────────

  function runEncode() {
    const raw = inputEl.value.trim();
    if (!raw) { showError('Paste something to encode first.'); return; }

    try {
      let encoded;
      if      (activeMode === 'unicode') encoded = Decoder.encodeUnicode(raw);
      else if (activeMode === 'base64')  encoded = Decoder.encodeBase64(raw);
      else if (activeMode === 'url')     encoded = Decoder.encodeURL(raw);

      render([{ type: activeMode, label: labelFor(activeMode), value: encoded }], 'encode');
    } catch (e) {
      showError(e.message);
    }
  }

  // ── Helpers ──────────────────────────────────────────────

  function labelFor(mode) {
    return { unicode: 'Unicode Escape', base64: 'Base64', url: 'URL Encoded' }[mode] || mode;
  }

  // ── Render ───────────────────────────────────────────────

  function render(items, op) {
    resultsEl.innerHTML = '';

    const strip = document.createElement('div');
    strip.className = `mode-strip is-${op}`;
    strip.innerHTML = `<span class="mode-strip-dot"></span>${op === 'encode' ? 'Encoded' : 'Decoded'}`;
    resultsEl.appendChild(strip);

    items.forEach(item => resultsEl.appendChild(makeCard(item)));
    showResults();
  }

  function makeCard(item) {
    const card = document.createElement('div');
    card.className = 'result-card';
    card.dataset.type = item.type;

    const header = document.createElement('div');
    header.className = 'result-card-header';

    const badge = document.createElement('div');
    badge.className = 'result-type-badge';
    badge.innerHTML = `<span class="badge-dot"></span>${escHtml(item.label)}`;

    const copyBtn = document.createElement('button');
    copyBtn.className = 'copy-btn';
    copyBtn.textContent = 'Copy';
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(item.value).then(() => {
        copyBtn.textContent = '✓ Copied';
        copyBtn.classList.add('copied');
        setTimeout(() => { copyBtn.textContent = 'Copy'; copyBtn.classList.remove('copied'); }, 1500);
      });
    });

    header.appendChild(badge);
    header.appendChild(copyBtn);

    const body = document.createElement('div');
    body.className = 'result-body';
    const text = document.createElement('div');
    text.className = 'result-text';
    text.textContent = item.value;
    body.appendChild(text);

    card.appendChild(header);
    card.appendChild(body);
    return card;
  }

  function renderNoChange() {
    resultsEl.innerHTML = `
      <div class="no-match-card">
        <span class="no-match-icon">∅</span>
        No change — the text may already be decoded, or it's not valid ${labelFor(activeMode)}.
      </div>`;
    showResults();
  }

  function showError(msg) {
    resultsEl.innerHTML = `
      <div class="error-card">
        <span class="error-icon">⚠</span>
        <span class="error-message">${escHtml(msg)}</span>
      </div>`;
    showResults();
  }

  function showResults() {
    resultsEl.classList.remove('hidden');
    emptyState.classList.add('hidden');
  }

  function showEmpty() {
    resultsEl.classList.add('hidden');
    emptyState.classList.remove('hidden');
  }

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  inputEl.focus();
})();
