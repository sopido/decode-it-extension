// background.js — Service Worker (Manifest V3)

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "decode-selection",
    title: 'Decode "%s"',
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "decode-selection" || !info.selectionText) return;
  if (!tab?.id) return;

  const tabId = tab.id;
  const text  = info.selectionText;

  // Inject content.js on-demand (guard inside prevents double-registration).
  try {
    await chrome.scripting.executeScript({ target: { tabId }, files: ["content.js"] });
  } catch (err) {
    console.warn("[Decode It] Injection failed:", err.message);
    return;
  }

  // Single message — content.js uses the rect it captured on last mouseup,
  // so we don't need a separate GET_SELECTION_RECT round-trip.
  chrome.tabs.sendMessage(
    tabId,
    { type: "DECODE_SELECTION", text },
    () => { void chrome.runtime.lastError; }
  );
});
