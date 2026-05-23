/**
 * decoder.js — decode & encode logic (popup only)
 */

const Decoder = (() => {

  // ── DECODE ────────────────────────────────────────────────

  function decodeUnicode(str) {
    try {
      return str
        .replace(/\\u([0-9a-fA-F]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
        .replace(/\\U([0-9a-fA-F]{8})/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)));
    } catch (e) { throw new Error('Unicode decode failed: ' + e.message); }
  }

  function decodeBase64(str) {
    try {
      const clean = str.replace(/\s/g, '');
      const raw = atob(clean);
      try {
        return decodeURIComponent(
          raw.split('').map(c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join('')
        );
      } catch { return raw; }
    } catch { throw new Error('Base64 decode failed: invalid encoding.'); }
  }

  function decodeURLEncoded(str) {
    try { return decodeURIComponent(str); }
    catch {
      try { return decodeURIComponent(str.replace(/\+/g, ' ')); }
      catch (e) { throw new Error('URL decode failed: ' + e.message); }
    }
  }

  // ── ENCODE ────────────────────────────────────────────────

  function encodeUnicode(str) {
    try {
      return Array.from(str).map(ch => {
        const cp = ch.codePointAt(0);
        if (cp <= 0x7e) return ch;
        if (cp <= 0xffff) return '\\u' + cp.toString(16).toUpperCase().padStart(4, '0');
        return '\\U' + cp.toString(16).toUpperCase().padStart(8, '0');
      }).join('');
    } catch (e) { throw new Error('Unicode encode failed: ' + e.message); }
  }

  function encodeBase64(str) {
    try {
      const bytes = new TextEncoder().encode(str);
      let binary = '';
      bytes.forEach(b => binary += String.fromCharCode(b));
      return btoa(binary);
    } catch (e) { throw new Error('Base64 encode failed: ' + e.message); }
  }

  function encodeURL(str) {
    try { return encodeURIComponent(str); }
    catch (e) { throw new Error('URL encode failed: ' + e.message); }
  }

  return {
    decodeUnicode, decodeBase64, decodeURLEncoded,
    encodeUnicode, encodeBase64, encodeURL
  };
})();
