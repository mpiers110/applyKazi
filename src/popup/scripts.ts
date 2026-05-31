/**
 * Popup scripts — opens the sidebar panel via chrome.sidePanel API.
 * Sends a message to the sidebar to navigate to a specific page.
 */

async function openSidePanelOnPage(page: 'email' | 'resume' | 'settings') {
  // Get the active tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;

  try {
    // Open the side panel
    await (chrome as any).sidePanel.open({ tabId: tab.id });

    // Wait briefly for the panel to initialize, then send navigation intent
    setTimeout(async () => {
      try {
        await chrome.runtime.sendMessage({ type: 'NAVIGATE', page });
      } catch {
        // Panel may not be ready yet — store intent in session storage as fallback
        await chrome.storage.session.set({ pendingNavPage: page });
      }
    }, 300);
  } catch (e) {
    console.error('ApplyKazi: Failed to open side panel', e);
  }

  window.close();
}

document.getElementById('open-email')?.addEventListener('click', () => openSidePanelOnPage('email'));
document.getElementById('open-resume')?.addEventListener('click', () => openSidePanelOnPage('resume'));
document.getElementById('open-settings')?.addEventListener('click', () => openSidePanelOnPage('settings'));
