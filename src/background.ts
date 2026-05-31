console.log(
  '[From the background context] Hello from the background worker/script!'
)
/**
 * Background service worker
 * - Configures side panel behaviour on install
 * - Listens for toolbar icon click → opens side panel
 * - Relays NAVIGATE messages from popup → sidebar
 */

const isFirefoxLike =
  import.meta.env.EXTENSION_PUBLIC_BROWSER === 'firefox' ||
  import.meta.env.EXTENSION_PUBLIC_BROWSER === 'gecko-based'

if (isFirefoxLike) {
  browser.browserAction.onClicked.addListener(() => {
    browser.sidebarAction.open()
  })

  browser.runtime.onMessage.addListener((message: any) => {
    if (!message || message.type !== 'openSidebar') return

    browser.sidebarAction.open()
  })
}

if (!isFirefoxLike) {
  chrome.action.onClicked.addListener(() => {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
  })
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || message.type !== 'openSidebar') return

  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })

  if (!chrome.sidePanel.open) return

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const activeTabId = tabs && tabs[0] && tabs[0].id
    if (!activeTabId) return

    try {
      chrome.sidePanel.open({ tabId: activeTabId })
    } catch (error) {
      console.error(error)
    }
  })
  if (message.type === 'NAVIGATE') {
    // Broadcast to all extension pages (the sidebar will receive this)
    chrome.runtime.sendMessage(message).catch(() => {
      // Sidebar not yet open — store it so the sidebar can pick it up on load
      chrome.storage.session.set({ pendingNavPage: message.page });
    });
    sendResponse({ ok: true });
  }
});


chrome.runtime.onInstalled.addListener(() => {
  // Allow the side panel to open on action click (Manifest V3 sidePanel API)
  (chrome as any).sidePanel
    .setPanelBehavior({ openPanelOnActionClick: false })
    .catch(() => {
      // API may not be available in older Chrome — silently ignore
    });
});

// When toolbar icon is clicked, open the side panel on the active tab
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  try {
    await (chrome as any).sidePanel.open({ tabId: tab.id });
  } catch (e) {
    console.error('ApplyKazi: Could not open side panel', e);
  }
});