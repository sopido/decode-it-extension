# ⌬ Decode It — Chrome Extension

A lightweight developer tool for decoding and encoding strings directly in your browser. No copy-pasting into online tools, no context switching — just select, right-click, and decode.

---

## Features

- **Decode & Encode** — supports Base64, Unicode escapes (`\uXXXX`), and URL encoding (`%20`, `+`)
- **Right-click overlay** — select any text on a page, right-click → *Decode "..."* and a floating panel appears near your selection
- **Popup interface** — click the extension icon to paste and decode/encode manually
- **Copy button** — one click to copy the result
- **Draggable overlay** — reposition the in-page panel anywhere
- **Dismiss anywhere** — click outside or press `Esc` to close the overlay
- **No passive page access** — the content script is injected on-demand only when you trigger a decode

---

## Installation (Developer Mode)

> The extension is not yet published to the Chrome Web Store. Install it manually:

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (toggle in the top-right corner)
4. Click **Load unpacked**
5. Select the `decode-it-extension` folder

The ⌬ icon will appear in your toolbar.

---

## Usage

### Right-click decode (in-page overlay)
1. Select any encoded text on a webpage
2. Right-click → **Decode "..."**
3. A floating panel appears near your selection with the decoded result
4. Click **Copy** to copy the result, or press `Esc` / click outside to dismiss

### Popup (manual)
1. Click the ⌬ extension icon in the toolbar
2. Paste your string into the text area
3. Select the format: **Base64**, **Unicode**, or **URL**
4. Click **Decode** or **Encode**

### Keyboard shortcuts (popup)

| Shortcut | Action |
|---|---|
| `Ctrl + Enter` | Decode |
| `Ctrl + Shift + Enter` | Encode |

---

## Supported Formats

| Format | Decode example | Encode example |
|---|---|---|
| **Base64** | `SGVsbG8gV29ybGQ=` → `Hello World` | `Hello World` → `SGVsbG8gV29ybGQ=` |
| **Unicode** | `\u0048\u0065\u006C\u006C\u006F` → `Hello` | `Hello` → `\u0048\u0065\u006C\u006C\u006F` |
| **URL** | `Hello%20World%21` → `Hello World!` | `Hello World!` → `Hello%20World%21` |

---

## File Structure

```
decode-it-extension/
├── manifest.json      # Extension config (Manifest V3)
├── background.js      # Service worker — context menu + on-demand script injection
├── content.js         # Injected on-demand — builds the in-page overlay panel
├── decoder.js         # Core decode/encode logic (used by popup)
├── popup.html         # Popup UI markup
├── popup.css          # Popup styles
├── popup.js           # Popup UI controller
└── icons/
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    └── icon128.png
```

---

## Permissions

| Permission | Why |
|---|---|
| `contextMenus` | Adds the right-click "Decode" menu item |
| `scripting` | Injects the overlay script into the page on demand |
| `activeTab` | Scopes the injection to the current tab only |

The extension does **not** request `<all_urls>` host permissions and does **not** auto-inject into any page.

---

## Tech Stack

- **Manifest V3** Chrome Extension
- Vanilla JavaScript — no frameworks or build tools
- HTML + CSS — custom dark UI with system monospace font stack

---

## Roadmap

- [ ] Publish to Chrome Web Store
- [ ] JWT decode support
- [ ] Hex decode/encode
- [ ] History of recent decodes
- [ ] Firefox / Edge support

---

## License

MIT — free to use, modify, and distribute.
