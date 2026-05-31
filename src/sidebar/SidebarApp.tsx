import React, { useState, useEffect } from 'react';
import { Page } from '../types';
import { useProfile } from '../hooks/useProfile';
import { EmailPage } from './EmailPage';
import { ResumePage } from './ResumePage';
import { SettingsPage } from './SettingsPage';

/* ── Icon helpers ── */
const EmailIcon = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M2 4h12M2 8h8M2 12h5" /><path d="M12 10l3 2-3 2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ResumeIcon = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="2" y="1" width="12" height="14" rx="1.5" /><path d="M5 5h6M5 8h6M5 11h4" strokeLinecap="round" />
  </svg>
);
const SettingsIcon = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="8" cy="8" r="2.5" />
    <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41" strokeLinecap="round" />
  </svg>
);

export const SidebarApp: React.FC = () => {
  const [page, setPage] = useState<Page>('email');
  const { profile, saveProfile, loaded, hasResume, hasApiKey } = useProfile();

  const showSettings = () => setPage('settings');

  // Listen for navigation messages from the popup
  useEffect(() => {
    // Check for a pending page set before this component mounted
    const checkPending = async () => {
      try {
        if (typeof chrome !== 'undefined' && chrome.storage?.session) {
          const result = await chrome.storage.session.get('pendingNavPage');
          if (result.pendingNavPage) {
            setPage(result.pendingNavPage as Page);
            await chrome.storage.session.remove('pendingNavPage');
          }
        }
      } catch { /* not in extension context */ }
    };
    checkPending();

    // Live message listener
    const handler = (message: any) => {
      if (message?.type === 'NAVIGATE' && message?.page) {
        setPage(message.page as Page);
      }
    };
    try {
      chrome?.runtime?.onMessage?.addListener(handler);
    } catch { /* not in extension context */ }
    return () => {
      try { chrome?.runtime?.onMessage?.removeListener(handler); } catch { /* ignore */ }
    };
  }, []);

  const navItems: { id: Page; icon: React.ReactNode; label: string; pip?: boolean }[] = [
    { id: 'email', icon: <EmailIcon />, label: 'Email' },
    { id: 'resume', icon: <ResumeIcon />, label: 'Resume' },
    { id: 'settings', icon: <SettingsIcon />, label: 'Settings', pip: !hasResume || !hasApiKey },
  ];

  if (!loaded) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg)' }}>
        <span style={{ color: 'var(--text3)', fontSize: 13 }}>Loading…</span>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg)' }}>

      {/* ── Header ── */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 18px 14px', borderBottom: '1px solid var(--border)', flexShrink: 0,
      }}>
        {/* <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontFamily: 'var(--fd)', fontSize: 20, letterSpacing: '-.02em' }}>Apply Kazi</span>
          <div style={{ width: 7, height: 7, background: 'var(--accent)', borderRadius: '50%', marginBottom: 2 }} />
        </div> */}

        <nav style={{ display: 'flex', gap: 3 }}>
          {navItems.map(({ id, icon, label, pip }) => (
            <button
              key={id}
              onClick={() => setPage(id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 5, padding: '6px 11px',
                borderRadius: 'var(--rs)', border: `1px solid ${page === id ? 'var(--border2)' : 'transparent'}`,
                background: page === id ? 'var(--surface2)' : 'transparent',
                color: page === id ? 'var(--text)' : 'var(--text2)',
                fontFamily: 'var(--fb)', fontSize: 12, fontWeight: 500,
                cursor: 'pointer', transition: 'all .15s', position: 'relative',
              }}
            >
              {icon}
              {label}
              {pip && (
                <span style={{
                  position: 'absolute', top: 4, right: 4,
                  width: 5, height: 5, borderRadius: '50%', background: 'var(--accent)',
                }} />
              )}
            </button>
          ))}
        </nav>
      </header>

      {/* ── Page Content ── */}
      <main style={{ flex: 1, padding: '0 18px', overflowY: 'auto' }}>
        {page === 'email' && (
          <EmailPage key="email" profile={profile} onGoToSettings={showSettings} />
        )}
        {page === 'resume' && (
          <ResumePage key="resume" profile={profile} onGoToSettings={showSettings} />
        )}
        {page === 'settings' && (
          <SettingsPage key="settings" profile={profile} onSave={saveProfile} />
        )}
      </main>
    </div>
  );
};
