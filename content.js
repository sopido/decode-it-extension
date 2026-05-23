// content.js — Decode It
// Injected on-demand via scripting.executeScript when user right-clicks → Decode.

(function () {
  if (window.__decodeItInjected) return;
  window.__decodeItInjected = true;

  // ── Decoder (inlined — MV3 content scripts can't import modules) ─────────────

  const Decoder = (() => {
    function decodeUnicode(str) {
      return str
        .replace(/\\u([0-9a-fA-F]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
        .replace(/\\U([0-9a-fA-F]{8})/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
    }

    function decodeBase64(str) {
      const clean = str.replace(/\s/g, '');
      const raw = atob(clean); // throws on invalid input
      try {
        return decodeURIComponent(
          raw.split('').map(c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join('')
        );
      } catch { return raw; }
    }

    function decodeURL(str) {
      try { return decodeURIComponent(str); }
      catch { return decodeURIComponent(str.replace(/\+/g, ' ')); }
    }

    function decodeAll(str) {
      const input = str.trim();
      if (!input) return { input, results: [], hasResults: false };
      const results = [];

      // Unicode escapes
      if (/\\u[0-9a-fA-F]{4}/i.test(input)) {
        try {
          const d = decodeUnicode(input);
          if (d !== input) results.push({ type: 'unicode', label: 'Unicode Escape', decoded: d });
        } catch {}
      }

      // URL encoding
      if (/%[0-9a-fA-F]{2}/.test(input) || /\+/.test(input)) {
        try {
          const d = decodeURL(input);
          if (d !== input) results.push({ type: 'url', label: 'URL Encoded', decoded: d });
        } catch {}
      }

      // Base64 — only attempt if string looks like valid base64
      const b64 = input.replace(/\s/g, '');
      if (/^[A-Za-z0-9+/]+=*$/.test(b64) && b64.length >= 4 && b64.length % 4 === 0) {
        try {
          const d = decodeBase64(input);
          if (d !== input) results.push({ type: 'base64', label: 'Base64', decoded: d });
        } catch {}
      }

      return { input, results, hasResults: results.length > 0 };
    }

    return { decodeAll };
  })();

  // ── Track last selection rect on mouseup ──────────────────────────────────────
  // By the time the context menu fires, getSelection() may already be cleared,
  // so we cache the rect eagerly on every mouseup.

  let lastSelectionRect = null;

  document.addEventListener('mouseup', () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && sel.toString().trim().length > 0) {
      const r = sel.getRangeAt(0).getBoundingClientRect();
      lastSelectionRect = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    }
  }, { passive: true });

  // ── Styles ────────────────────────────────────────────────────────────────────

  const STYLES = `
    #__dit-root {
      all: initial;
      position: fixed;
      z-index: 2147483647;
      pointer-events: none;
      font-family: 'JetBrains Mono', 'Fira Code', Consolas, monospace;
    }

    #__dit-panel {
      pointer-events: all;
      width: 340px;
      background: #0d0f14;
      border: 1px solid #1e2330;
      border-radius: 10px;
      box-shadow:
        0 0 0 1px rgba(79,255,176,0.08),
        0 12px 40px rgba(0,0,0,0.75),
        0 3px 10px rgba(0,0,0,0.5);
      overflow: hidden;
      animation: __dit-in 0.18s cubic-bezier(0.16,1,0.3,1) both;
    }

    @keyframes __dit-in {
      from { opacity:0; transform: scale(0.93) translateY(-5px); }
      to   { opacity:1; transform: scale(1) translateY(0); }
    }

    #__dit-panel.__dit-out {
      animation: __dit-out 0.13s ease-in both;
    }

    @keyframes __dit-out {
      from { opacity:1; transform: scale(1); }
      to   { opacity:0; transform: scale(0.95); }
    }

    .__dit-header {
      display: flex;
      align-items: center;
      padding: 9px 12px;
      background: #13161e;
      border-bottom: 1px solid #1e2330;
      user-select: none;
      position: relative;
      cursor: move;
    }

    .__dit-header::after {
      content: '';
      position: absolute;
      bottom: 0; left: 0; right: 0; height: 1px;
      background: linear-gradient(90deg, transparent, rgba(79,255,176,0.3), transparent);
    }

    .__dit-logo {
      display: flex;
      align-items: center;
      gap: 6px;
      color: #e8edf5;
      font-size: 13px;
      font-weight: 700;
      flex: 1;
    }

    .__dit-logo-icon { color: #4fffb0; filter: drop-shadow(0 0 5px #4fffb099); }
    .__dit-logo em   { font-style: normal; color: #4fffb0; }

    .__dit-close {
      all: unset;
      color: #3a4260;
      font-size: 20px;
      line-height: 1;
      cursor: pointer;
      padding: 0 3px;
      transition: color 0.1s;
    }
    .__dit-close:hover { color: #e8edf5; }

    .__dit-body {
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-height: 280px;
      overflow-y: auto;
      scrollbar-width: thin;
      scrollbar-color: #1e2330 transparent;
    }

    .__dit-source {
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 10px;
      padding: 7px 10px;
      background: #0a0c10;
      border: 1px solid #1e2330;
      border-radius: 6px;
      color: #6b7897;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .__dit-card {
      background: #13161e;
      border: 1px solid #1e2330;
      border-radius: 8px;
      overflow: hidden;
    }

    .__dit-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 10px;
      border-bottom: 1px solid #1e2330;
    }

    .__dit-badge {
      display: flex;
      align-items: center;
      gap: 5px;
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 9.5px;
      font-weight: 600;
      letter-spacing: 0.07em;
      text-transform: uppercase;
    }

    .__dit-dot { width:5px; height:5px; border-radius:50%; flex-shrink:0; }

    .__dit-card[data-type="unicode"] .__dit-dot  { background:#7c9fff; }
    .__dit-card[data-type="unicode"] .__dit-badge { color:#7c9fff; }
    .__dit-card[data-type="base64"]  .__dit-dot  { background:#ff9d5c; }
    .__dit-card[data-type="base64"]  .__dit-badge { color:#ff9d5c; }
    .__dit-card[data-type="url"]     .__dit-dot  { background:#c084fc; }
    .__dit-card[data-type="url"]     .__dit-badge { color:#c084fc; }

    .__dit-copy {
      all: unset;
      border: 1px solid #1e2330;
      color: #6b7897;
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 9px;
      padding: 2px 7px;
      border-radius: 4px;
      cursor: pointer;
      letter-spacing: 0.04em;
      transition: border-color 0.1s, color 0.1s;
    }
    .__dit-copy:hover         { border-color:#4fffb0; color:#4fffb0; }
    .__dit-copy.__dit-copied  { border-color:#4fffb0; color:#4fffb0; }

    .__dit-value {
      padding: 8px 10px;
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 11px;
      line-height: 1.65;
      color: #e8edf5;
      word-break: break-all;
      white-space: pre-wrap;
    }

    .__dit-empty {
      text-align: center;
      padding: 18px 10px;
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 10.5px;
      color: #3a4260;
      line-height: 1.6;
    }

    .__dit-empty-icon { font-size: 20px; display: block; margin-bottom: 6px; }
  `;

  function injectStyles() {
    if (document.getElementById('__dit-styles')) return;
    const s = document.createElement('style');
    s.id = '__dit-styles';
    s.textContent = STYLES;
    (document.head || document.documentElement).appendChild(s);
  }

  // ── Panel build ───────────────────────────────────────────────────────────────

  function buildPanel(output) {
    injectStyles();
    removePanel();

    const root  = document.createElement('div');
    root.id = '__dit-root';

    const panel = document.createElement('div');
    panel.id = '__dit-panel';

    // Header (doubles as drag handle)
    const header = document.createElement('div');
    header.className = '__dit-header';
    header.innerHTML = `
      <div class="__dit-logo">
        <span class="__dit-logo-icon">⌬</span>
        <span>decode<em>it</em></span>
      </div>
      <button class="__dit-close" title="Close (Esc)">×</button>`;
    header.querySelector('.__dit-close').addEventListener('click', closePanel);
    panel.appendChild(header);

    // Body
    const body = document.createElement('div');
    body.className = '__dit-body';

    // Source preview
    const src = document.createElement('div');
    src.className = '__dit-source';
    src.textContent = '▸ ' + output.input.slice(0, 90) + (output.input.length > 90 ? '…' : '');
    body.appendChild(src);

    if (!output.hasResults) {
      const empty = document.createElement('div');
      empty.className = '__dit-empty';
      empty.innerHTML = `<span class="__dit-empty-icon">∅</span>No recognizable encoding detected.`;
      body.appendChild(empty);
    } else {
      output.results.forEach(r => body.appendChild(makeCard(r)));
    }

    panel.appendChild(body);
    root.appendChild(panel);
    document.body.appendChild(root);

    position(root);
    makeDraggable(root, header);

    // Dismiss on outside click or Escape
    setTimeout(() => {
      document.addEventListener('mousedown', onOutsideClick, { capture: true });
    }, 60);
    document.addEventListener('keydown', onEsc);
  }

  function makeCard(result) {
    const card = document.createElement('div');
    card.className = '__dit-card';
    card.dataset.type = result.type;

    const head = document.createElement('div');
    head.className = '__dit-card-head';

    const badge = document.createElement('div');
    badge.className = '__dit-badge';
    badge.innerHTML = `<span class="__dit-dot"></span>${escHtml(result.label)}`;

    const copy = document.createElement('button');
    copy.className = '__dit-copy';
    copy.textContent = 'Copy';
    copy.addEventListener('click', () => {
      navigator.clipboard.writeText(result.decoded).then(() => {
        copy.textContent = '✓ Copied';
        copy.classList.add('__dit-copied');
        setTimeout(() => { copy.textContent = 'Copy'; copy.classList.remove('__dit-copied'); }, 1500);
      });
    });

    head.appendChild(badge);
    head.appendChild(copy);

    const val = document.createElement('div');
    val.className = '__dit-value';
    val.textContent = result.decoded;

    card.appendChild(head);
    card.appendChild(val);
    return card;
  }

  // ── Position ──────────────────────────────────────────────────────────────────

  function position(root) {
    const MARGIN = 14, W = 340, H = 320;
    const vw = window.innerWidth, vh = window.innerHeight;
    const r = lastSelectionRect;

    let left = r ? r.left : MARGIN;
    let top  = r ? r.bottom + 10 : MARGIN;

    if (r && top + H + MARGIN > vh) top = r.top - H - 10;

    left = Math.max(MARGIN, Math.min(left, vw - W - MARGIN));
    top  = Math.max(MARGIN, Math.min(top,  vh - H - MARGIN));

    root.style.left = left + 'px';
    root.style.top  = top  + 'px';
  }

  // ── Drag ──────────────────────────────────────────────────────────────────────

  function makeDraggable(root, handle) {
    let sx, sy, ox, oy;
    handle.addEventListener('mousedown', e => {
      // Don't drag when clicking the close button
      if (e.target.classList.contains('__dit-close')) return;
      e.preventDefault();
      sx = e.clientX; sy = e.clientY;
      ox = parseInt(root.style.left) || 0;
      oy = parseInt(root.style.top)  || 0;
      const move = e => {
        root.style.left = (ox + e.clientX - sx) + 'px';
        root.style.top  = (oy + e.clientY - sy) + 'px';
      };
      const up = () => {
        document.removeEventListener('mousemove', move);
        document.removeEventListener('mouseup', up);
      };
      document.addEventListener('mousemove', move);
      document.addEventListener('mouseup', up);
    });
  }

  // ── Close ─────────────────────────────────────────────────────────────────────

  function closePanel() {
    const panel = document.getElementById('__dit-panel');
    if (panel) {
      panel.classList.add('__dit-out');
      panel.addEventListener('animationend', removePanel, { once: true });
    } else {
      removePanel();
    }
    document.removeEventListener('mousedown', onOutsideClick, { capture: true });
    document.removeEventListener('keydown', onEsc);
  }

  function removePanel() {
    document.getElementById('__dit-root')?.remove();
  }

  function onOutsideClick(e) {
    const root = document.getElementById('__dit-root');
    if (root && !root.contains(e.target)) closePanel();
  }

  function onEsc(e) {
    if (e.key === 'Escape') closePanel();
  }

  // ── Util ──────────────────────────────────────────────────────────────────────

  function escHtml(s) {
    return String(s)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // ── Message listener ──────────────────────────────────────────────────────────

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === 'DECODE_SELECTION') {
      const output = Decoder.decodeAll(msg.text);
      buildPanel(output);
      sendResponse({ ok: true });
      return true; // keep message channel open
    }
  });

})();
