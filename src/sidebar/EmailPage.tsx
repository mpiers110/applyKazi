import React, { useState, useRef } from 'react';
import { Profile, Tone } from '../types';
import { useClaude } from '../hooks/useClaude';
import { buildEmailPrompt } from '../utils/prompts';
import emailjs from '@emailjs/browser';
import {
  Button, OutputCard, TonePill, Label, FieldHint, FieldGroup, FieldRow,
  CharCount, Badge, Notice,
} from '../components/ui';

interface EmailPageProps {
  profile: Profile;
  onGoToSettings: () => void;
}

const TONES: Tone[] = ['professional', 'enthusiastic', 'concise', 'creative', 'formal'];

export const EmailPage: React.FC<EmailPageProps> = ({ profile, onGoToSettings }) => {
  const [jd, setJd] = useState('');
  const [strength, setStrength] = useState('');
  const [extra, setExtra] = useState('');
  const [tone, setTone] = useState<Tone>('professional');
  const [emailText, setEmailText] = useState('');
  const [copyLabel, setCopyLabel] = useState('copy');

  // Send panel
  const [sendOpen, setSendOpen] = useState(false);
  const [sendTo, setSendTo] = useState('');
  const [sendSubject, setSendSubject] = useState('');
  const [sendCc, setSendCc] = useState('');
  const [sendStatus, setSendStatus] = useState<{ msg: string; ok: boolean } | null>(null);
  const [sending, setSending] = useState(false);

  const lastJD = useRef('');
  const { generate, status, error } = useClaude({ apiKey: profile.openRouterKey, selectedModel: profile.selectedModel, maxTokens: 1200 });

  const hasResume = profile.resume.trim().length > 50;
  const isLoading = status === 'loading';
  const isReady = status === 'done' && !!emailText;

  const doGenerate = async (regen = false) => {
    const target = regen ? lastJD.current : jd.trim();
    if (!target) return;
    lastJD.current = target;
    setSendOpen(false);
    const result = await generate(buildEmailPrompt(target, profile, tone, strength, extra));
    if (result) {
      setEmailText(result);
      const m = result.match(/^Subject:\s*(.+)/im);
      if (m) setSendSubject(m[1].trim());
    }
  };

  const copyEmail = async () => {
    if (!emailText) return;
    await navigator.clipboard.writeText(emailText);
    setCopyLabel('copied ✓');
    setTimeout(() => setCopyLabel('copy'), 2200);
  };

  const sendEmail = async () => {
    if (!sendTo || !sendSubject || !emailText) return;
    setSending(true);
    setSendStatus(null);
    const body = emailText.replace(/^Subject:[^\n]*\n?/im, '').trim();
    try {
      await emailjs.send(profile.ejsService, profile.ejsTemplate, {
        to_email: sendTo, cc_email: sendCc, subject: sendSubject,
        message: body, from_name: profile.ejsFromName || profile.name || 'Applicant',
        reply_to: profile.email || '',
      });
      setSendStatus({ msg: `✓ Sent to ${sendTo}`, ok: true });
    } catch (err: any) {
      setSendStatus({ msg: '✗ ' + (err?.text || err?.message || 'Check EmailJS settings.'), ok: false });
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, padding: '24px 0 48px' }}>

      {/* Title row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <h1 style={{ fontFamily: 'var(--fd)', fontSize: 26, letterSpacing: '-.03em', lineHeight: 1.1 }}>
          Write your <em style={{ fontStyle: 'italic', color: 'var(--accent)' }}>perfect</em><br />application email
        </h1>
        {!hasResume ? (
          <Badge color="red" onClick={onGoToSettings}>⚠ No resume</Badge>
        ) : (
          <Badge color="green">✓ Resume loaded</Badge>
        )}
      </div>

      {!profile.openRouterKey && (
        <Notice type="warn">
          ⚠ No API key set. <span onClick={onGoToSettings} style={{ color: 'var(--info)', cursor: 'pointer', textDecoration: 'underline' }}>Add it in Settings →</span>
        </Notice>
      )}

      {/* JD input */}
      <div>
        <Label>Job description</Label>
        <textarea
          rows={7}
          value={jd}
          onChange={e => setJd(e.target.value)}
          placeholder="Paste the full job description here — role title, responsibilities, requirements…"
          style={{ width: '100%' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
          <FieldHint>More detail = better output</FieldHint>
          <CharCount value={jd} />
        </div>
      </div>

      {/* Extra context */}
      <div>
        <Label optional>Extra context</Label>
        <FieldRow>
          <FieldGroup>
            <input type="text" value={strength} onChange={e => setStrength(e.target.value)} placeholder="Key strength to highlight" />
            <FieldHint>e.g. 5 yrs React, led 10-person team</FieldHint>
          </FieldGroup>
          <FieldGroup>
            <input type="text" value={extra} onChange={e => setExtra(e.target.value)} placeholder="Anything else to mention?" />
            <FieldHint>e.g. referral name, portfolio URL</FieldHint>
          </FieldGroup>
        </FieldRow>
      </div>

      {/* Tone */}
      <div>
        <Label>Tone</Label>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {TONES.map(t => (
            <TonePill key={t} label={t.charAt(0).toUpperCase() + t.slice(1)} active={tone === t} onClick={() => setTone(t)} />
          ))}
        </div>
      </div>

      <Button variant="primary" loading={isLoading} disabled={!jd.trim() || isLoading} onClick={() => doGenerate()}>
        {!isLoading && (
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        )}
        {isLoading ? 'Generating…' : 'Generate email'}
      </Button>

      {/* Output */}
      <OutputCard
        statusLabel={isReady ? 'Email ready' : isLoading ? 'Generating…' : error ? 'Error' : 'Waiting for input'}
        statusReady={isReady}
        actions={
          <>
            <button onClick={copyEmail} style={{
              padding: '3px 8px', borderRadius: 'var(--rs)', border: '1px solid var(--border)',
              background: 'transparent', color: copyLabel.includes('✓') ? 'var(--success)' : 'var(--text2)',
              fontFamily: 'var(--fm)', fontSize: 10, cursor: 'pointer',
            }}>{copyLabel}</button>
            <button onClick={() => doGenerate(true)} style={{
              padding: '3px 8px', borderRadius: 'var(--rs)', border: '1px solid var(--border)',
              background: 'transparent', color: 'var(--text2)', fontFamily: 'var(--fm)', fontSize: 10, cursor: 'pointer',
            }}>regenerate</button>
            {isReady && (
              <button onClick={() => setSendOpen(v => !v)} style={{
                padding: '3px 8px', borderRadius: 'var(--rs)', fontSize: 10, fontWeight: 600, cursor: 'pointer',
                background: 'var(--info-dim)', border: '1px solid rgba(110,184,255,.3)', color: 'var(--info)',
                fontFamily: 'var(--fb)',
              }}>✉ send</button>
            )}
          </>
        }
      >
        {isLoading ? (
          <span style={{ color: 'var(--text3)', fontStyle: 'italic' }}>Crafting your email…</span>
        ) : error ? (
          <span style={{ color: 'var(--danger)' }}>{error}</span>
        ) : emailText ? (
          emailText
        ) : (
          <span style={{ color: 'var(--text3)', fontStyle: 'italic' }}>Your application email will appear here…</span>
        )}
      </OutputCard>

      {/* Send Panel */}
      {sendOpen && isReady && (
        <div style={{
          background: 'var(--surface)', border: '1px solid rgba(110,184,255,.2)',
          borderRadius: 'var(--r)', overflow: 'hidden', animation: 'fadeUp .18s ease',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '10px 14px', background: 'rgba(110,184,255,.06)', borderBottom: '1px solid rgba(110,184,255,.12)',
          }}>
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--info)', display: 'flex', alignItems: 'center', gap: 6 }}>
              ✉ Send this email
            </span>
            <button onClick={() => setSendOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', fontSize: 14 }}>✕</button>
          </div>
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {!profile.ejsPubKey && (
              <Notice type="warn">
                EmailJS not configured. <span onClick={onGoToSettings} style={{ color: 'var(--info)', cursor: 'pointer', textDecoration: 'underline' }}>Set it up in Settings →</span>
              </Notice>
            )}
            <FieldRow>
              <FieldGroup>
                <label style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 500 }}>To — recipient email</label>
                <input type="email" value={sendTo} onChange={e => setSendTo(e.target.value)} placeholder="hiring@company.com" />
              </FieldGroup>
              <FieldGroup>
                <label style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 500 }}>Subject</label>
                <input type="text" value={sendSubject} onChange={e => setSendSubject(e.target.value)} placeholder="Auto-filled…" />
              </FieldGroup>
            </FieldRow>
            <FieldGroup>
              <label style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 500 }}>CC (optional)</label>
              <input type="text" value={sendCc} onChange={e => setSendCc(e.target.value)} placeholder="e.g. your own address" />
            </FieldGroup>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Button variant="info" loading={sending} disabled={!profile.ejsPubKey || sending || !sendTo} onClick={sendEmail}>
                {!sending && '→'} {sending ? 'Sending…' : 'Send now'}
              </Button>
              {sendStatus && (
                <span style={{ fontSize: 12, color: sendStatus.ok ? 'var(--success)' : 'var(--danger)' }}>
                  {sendStatus.msg}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
