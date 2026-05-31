import React, { useState, useEffect } from 'react';
import { Profile } from '../types';
import emailjs from '@emailjs/browser';
import {
  Button, Badge, Divider, Label, FieldHint, FieldGroup, FieldRow, Notice, CharCount,
} from '../components/ui';

interface SettingsPageProps {
  profile: Profile;
  onSave: (p: Profile) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ profile, onSave }) => {
  const [form, setForm] = useState<Profile>(profile);
  const [saved, setSaved] = useState(false);
  const [testStatus, setTestStatus] = useState<{ msg: string; ok: boolean } | null>(null);
  const [testing, setTesting] = useState(false);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => { setForm(profile); }, [profile]);

  const set = (key: keyof Profile) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSave = () => {
    onSave(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const testConnection = async () => {
    if (!form.ejsPubKey || !form.ejsService || !form.ejsTemplate) {
      setTestStatus({ msg: 'Fill in all three EmailJS fields first.', ok: false });
      return;
    }
    setTesting(true);
    setTestStatus(null);
    const toAddr = form.email || 'test@example.com';
    try {
      emailjs.init({ publicKey: form.ejsPubKey });
      await emailjs.send(form.ejsService, form.ejsTemplate, {
        to_email: toAddr, cc_email: '', subject: 'Apply Kazi — connection test ✓',
        message: 'This is a test email confirming your EmailJS setup is working.',
        from_name: form.ejsFromName || 'Apply Kazi', reply_to: toAddr,
      });
      setTestStatus({ msg: `✓ Connected! Test email sent to ${toAddr}`, ok: true });
    } catch (err: any) {
      setTestStatus({ msg: '✗ ' + (err?.text || err?.message || 'Check your IDs and try again.'), ok: false });
    } finally {
      setTesting(false);
    }
  };

  const hasResume = form.resume.trim().length > 50;
  const hasApiKey = form.openRouterKey.trim().length > 10;
  const hasEmailJs = !!(form.ejsPubKey && form.ejsService && form.ejsTemplate);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, padding: '24px 0 48px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--fd)', fontSize: 24, letterSpacing: '-.02em', lineHeight: 1.2 }}>
            Profile, resume<br />&amp; email setup
          </h2>
          <p style={{ marginTop: 6, fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, maxWidth: 380 }}>
            Your resume and profile guide the AI. Add your OpenRouter API key to power generation. EmailJS lets you send directly from the extension.
          </p>
        </div>
        <Button variant="save" style={saved ? { color: 'var(--success)', borderColor: 'rgba(110,255,160,.35)', background: 'var(--success-dim)' } : {}} onClick={handleSave}>
          {saved ? 'Saved ✓' : 'Save settings'}
        </Button>
      </div>

      <Divider />

      {/* ── OpenRouter API Key ── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <Label>OpenRouter API Key</Label>
          {hasApiKey ? <Badge color="green">✓ Set</Badge> : <Badge color="red">Required</Badge>}
        </div>
        <FieldGroup>
          <div style={{ position: 'relative' }}>
            <input
              type={showKey ? 'text' : 'password'}
              value={form.openRouterKey}
              onChange={set('openRouterKey')}
              placeholder="sk-ant-api03-…"
              style={{ paddingRight: 60 }}
            />
            <button onClick={() => setShowKey(v => !v)} style={{
              position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
              background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 11, fontFamily: 'var(--fm)',
            }}>{showKey ? 'hide' : 'show'}</button>
          </div>
          <FieldHint>
            Get your key at{' '}
            <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer" style={{ color: 'var(--info)' }}>
              openrouter.ai
            </a>. Stored locally on your device — never sent anywhere except OpenRouter's API.
          </FieldHint>
        </FieldGroup>
      </div>

      <Divider />

      {/* ── Model Selection ── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <Label>Model Selection</Label>
        </div>
        <FieldGroup>
          <select value={form.selectedModel} onChange={(e) => setForm({ ...form, selectedModel: e.target.value })} style={{ width: '100%' }}>
            <option value="meta-llama/llama-3.3-70b-versatile">Llama 3.3 70B</option>
            <option value="x-ai/grok-4.1-fast">Grok 4.1 Fast</option>
            <option value="mistralai/mixtral-8x22b-instruct">Mixtral 8x22B</option>
            <option value="anthropic/claude-3.5-sonnet">Claude 3.5 Sonnet</option>
            <option value="google/gemini-2.5-pro">Gemini 2.5 Pro</option>
          </select>
          <FieldHint>
            Choose your preferred AI model.
          </FieldHint>
        </FieldGroup>
      </div>

      <Divider />

      {/* ── Personal Info ── */}
      <div>
        <Label>Personal info</Label>
        <FieldRow>
          <FieldGroup><input type="text" value={form.name} onChange={set('name')} placeholder="Full name" /></FieldGroup>
          <FieldGroup><input type="text" value={form.role} onChange={set('role')} placeholder="Current / target role title" /></FieldGroup>
          <FieldGroup><input type="text" value={form.email} onChange={set('email')} placeholder="Email address" /></FieldGroup>
          <FieldGroup><input type="text" value={form.phone} onChange={set('phone')} placeholder="Phone number (optional)" /></FieldGroup>
          <FieldGroup><input type="text" value={form.location} onChange={set('location')} placeholder="City, Country" /></FieldGroup>
          <FieldGroup><input type="text" value={form.linkedin} onChange={set('linkedin')} placeholder="LinkedIn / portfolio URL" /></FieldGroup>
        </FieldRow>
      </div>

      <Divider />

      {/* ── Resume ── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <Label>Resume content</Label>
          {hasResume ? <Badge color="green">✓ Loaded</Badge> : <Badge color="red">Required</Badge>}
        </div>
        <textarea
          rows={12}
          value={form.resume}
          onChange={set('resume')}
          placeholder={"Paste your full resume here as plain text.\n\nInclude:\n• Work experience (company, title, dates, key achievements)\n• Education\n• Skills & certifications\n• Projects / volunteer work"}
          style={{ width: '100%' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
          <FieldHint>Plain text is fine — no formatting needed</FieldHint>
          <CharCount value={form.resume} />
        </div>
      </div>

      <Divider />

      {/* ── Writing Preferences ── */}
      <div>
        <Label>Writing preferences</Label>
        <FieldRow>
          <FieldGroup>
            <input type="text" value={form.signature} onChange={set('signature')} placeholder="Email sign-off (e.g. Best regards)" />
          </FieldGroup>
          <FieldGroup>
            <input type="text" value={form.extraInfo} onChange={set('extraInfo')} placeholder="Always mention (e.g. open to relocation)" />
          </FieldGroup>
        </FieldRow>
      </div>

      <Divider />

      {/* ── EmailJS ── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <Label>Email sending (EmailJS)</Label>
          {hasEmailJs ? <Badge color="blue">✓ Configured</Badge> : <Badge color="gray">Not configured</Badge>}
        </div>

        <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 18, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>EmailJS — send via Gmail</h3>
            <p style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>
              Sends emails through your Gmail. Free tier: 200 emails/month. Credentials stay on your device.
            </p>
          </div>

          <Notice type="info">
            <span>
              <strong>One-time setup (~5 min):</strong> Sign up at{' '}
              <a href="https://www.emailjs.com" target="_blank" rel="noreferrer" style={{ color: 'var(--info)' }}>emailjs.com</a>
              {' '}→ connect Gmail → create template with <code style={{ background: 'var(--surface3)', padding: '1px 4px', borderRadius: 4, fontFamily: 'var(--fm)', fontSize: 11, color: 'var(--accent)' }}>{'{{to_email}}'}</code>{' '}
              <code style={{ background: 'var(--surface3)', padding: '1px 4px', borderRadius: 4, fontFamily: 'var(--fm)', fontSize: 11, color: 'var(--accent)' }}>{'{{subject}}'}</code>{' '}
              <code style={{ background: 'var(--surface3)', padding: '1px 4px', borderRadius: 4, fontFamily: 'var(--fm)', fontSize: 11, color: 'var(--accent)' }}>{'{{message}}'}</code>{' '}
              → copy the 3 IDs below.
            </span>
          </Notice>

          <FieldRow>
            <FieldGroup>
              <Label>Public Key</Label>
              <input type="text" value={form.ejsPubKey} onChange={set('ejsPubKey')} placeholder="aBcDeFgHiJkLmNoPq" />
              <FieldHint>Account → General → Public Key</FieldHint>
            </FieldGroup>
            <FieldGroup>
              <Label>Service ID</Label>
              <input type="text" value={form.ejsService} onChange={set('ejsService')} placeholder="service_xxxxxxx" />
            </FieldGroup>
            <FieldGroup>
              <Label>Template ID</Label>
              <input type="text" value={form.ejsTemplate} onChange={set('ejsTemplate')} placeholder="template_xxxxxxx" />
            </FieldGroup>
            <FieldGroup>
              <Label>Sender display name</Label>
              <input type="text" value={form.ejsFromName} onChange={set('ejsFromName')} placeholder="e.g. Alex Kamau" />
            </FieldGroup>
          </FieldRow>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Button variant="ghost" loading={testing} disabled={testing} onClick={testConnection}>
              {!testing && '⟳'} {testing ? 'Testing…' : 'Test connection'}
            </Button>
            {testStatus && (
              <span style={{ fontSize: 12, color: testStatus.ok ? 'var(--success)' : 'var(--danger)' }}>
                {testStatus.msg}
              </span>
            )}
          </div>
        </div>
      </div>

      <Button
        variant="save"
        style={{ alignSelf: 'flex-start', padding: '10px 24px', fontSize: 13, ...(saved ? { color: 'var(--success)', borderColor: 'rgba(110,255,160,.35)', background: 'var(--success-dim)' } : {}) }}
        onClick={handleSave}
      >
        {saved ? 'Saved ✓' : 'Save settings'}
      </Button>
    </div>
  );
};
