import React, { useState, useRef } from 'react';
import { Profile, ResumeData } from '../types';
import { useClaude } from '../hooks/useClaude';
import { buildResumePrompt } from '../utils/prompts';
import {
  Button, OutputCard, Label, FieldHint, FieldGroup, FieldRow, CharCount, Badge, Notice,
} from '../components/ui';

interface ResumePageProps {
  profile: Profile;
  onGoToSettings: () => void;
}

/* ── Escape HTML for the printable doc ── */
const esc = (str: string) =>
  String(str || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');

function buildResumeHTML(d: ResumeData, profile: Profile): string {
  let html = '';
  html += `<div class="r-name">${esc(d.name || profile.name || '')}</div>`;
  if (d.tagline) html += `<div class="r-tagline">${esc(d.tagline)}</div>`;

  const c = d.contact || {};
  const contacts: string[] = [];
  if (c.email || profile.email) contacts.push(`<span>✉ ${esc(c.email || profile.email)}</span>`);
  if (c.phone || profile.phone) contacts.push(`<span>📞 ${esc(c.phone || profile.phone)}</span>`);
  if (c.location || profile.location) contacts.push(`<span>📍 ${esc(c.location || profile.location)}</span>`);
  if (c.linkedin || profile.linkedin) contacts.push(`<span>🔗 ${esc(c.linkedin || profile.linkedin)}</span>`);
  if (contacts.length) html += `<div class="r-contact">${contacts.join('')}</div>`;

  if (d.summary) {
    html += `<div class="r-section"><div class="r-section-title">Professional Summary</div><div class="r-summary">${esc(d.summary)}</div></div>`;
  }

  if (d.experience?.length) {
    html += `<div class="r-section"><div class="r-section-title">Experience</div>`;
    d.experience.forEach(job => {
      html += `<div class="r-job">
        <div class="r-job-header"><span class="r-job-title">${esc(job.title)}</span><span class="r-job-dates">${esc(job.dates)}</span></div>
        <div class="r-job-company">${esc(job.company)}</div>
        <ul class="r-bullets">${(job.bullets || []).map(b => `<li>${esc(b)}</li>`).join('')}</ul>
      </div>`;
    });
    html += `</div>`;
  }

  if (d.education?.length) {
    html += `<div class="r-section"><div class="r-section-title">Education</div>`;
    d.education.forEach(e => {
      html += `<div class="r-edu">
        <div class="r-edu-row"><span class="r-edu-school">${esc(e.school)}</span><span class="r-edu-year">${esc(e.year)}</span></div>
        <div class="r-edu-degree">${esc(e.degree)}</div>
      </div>`;
    });
    html += `</div>`;
  }

  if (d.skills?.length) {
    html += `<div class="r-section"><div class="r-section-title">Skills</div><div class="r-skills-grid">
      ${d.skills.map(s => `<span class="r-skill-tag">${esc(s)}</span>`).join('')}
    </div></div>`;
  }

  if (d.certifications?.length) {
    html += `<div class="r-section"><div class="r-section-title">Certifications</div>
      ${d.certifications.map(c => `<div class="r-cert">• ${esc(c)}</div>`).join('')}
    </div>`;
  }

  if (d.projects?.length) {
    html += `<div class="r-section"><div class="r-section-title">Projects</div>`;
    d.projects.forEach(p => {
      html += `<div class="r-job" style="margin-bottom:10px">
        <div class="r-job-title" style="margin-bottom:3px">${esc(p.name)}</div>
        <div style="font-size:13px;color:#444;line-height:1.55">${esc(p.description)}</div>
      </div>`;
    });
    html += `</div>`;
  }

  return html;
}

/* ── Resume doc CSS injected once ── */
const RESUME_DOC_STYLES = `
  .resume-doc{padding:32px 38px;font-family:'Georgia',serif;font-size:13px;line-height:1.6;color:#1a1a1a;background:#fff}
  .r-name{font-size:24px;font-weight:700;letter-spacing:-.02em;color:#111;margin-bottom:3px}
  .r-tagline{font-size:12.5px;color:#555;margin-bottom:7px}
  .r-contact{font-size:11.5px;color:#666;display:flex;flex-wrap:wrap;gap:3px 14px;margin-bottom:18px;padding-bottom:12px;border-bottom:2px solid #111}
  .r-section{margin-bottom:18px}
  .r-section-title{font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#111;border-bottom:1px solid #ddd;padding-bottom:4px;margin-bottom:10px}
  .r-summary{font-size:12.5px;color:#333;line-height:1.65}
  .r-job{margin-bottom:13px}
  .r-job-header{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:3px;margin-bottom:2px}
  .r-job-title{font-weight:700;font-size:13px;color:#111}
  .r-job-dates{font-size:11.5px;color:#777;font-style:italic}
  .r-job-company{font-size:12px;color:#444;margin-bottom:4px}
  .r-bullets{padding-left:15px;margin:0}
  .r-bullets li{font-size:12.5px;color:#333;margin-bottom:2px;line-height:1.5}
  .r-edu{margin-bottom:9px}
  .r-edu-row{display:flex;justify-content:space-between;flex-wrap:wrap;gap:2px}
  .r-edu-school{font-weight:700;font-size:12.5px;color:#111}
  .r-edu-year{font-size:11.5px;color:#777;font-style:italic}
  .r-edu-degree{font-size:12px;color:#444}
  .r-skills-grid{display:flex;flex-wrap:wrap;gap:5px}
  .r-skill-tag{background:#f3f4f6;border:1px solid #e5e7eb;border-radius:4px;padding:2px 9px;font-size:11.5px;color:#333}
  .r-cert{font-size:12.5px;color:#333;margin-bottom:3px}
`;

export const ResumePage: React.FC<ResumePageProps> = ({ profile, onGoToSettings }) => {
  const [jd, setJd] = useState('');
  const [emphasis, setEmphasis] = useState('');
  const [deemphasis, setDeemphasis] = useState('');
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [copyLabel, setCopyLabel] = useState('copy text');
  const lastJD = useRef('');

  const { generate, status, error } = useClaude({ apiKey: profile.openRouterKey, selectedModel: profile.selectedModel, maxTokens: 4000 });
  const hasResume = profile.resume.trim().length > 50;
  const isLoading = status === 'loading';
  const isReady = status === 'done' && !!resumeData;

  const doTailor = async (regen = false) => {
    const target = regen ? lastJD.current : jd.trim();
    if (!target) return;
    if (!hasResume) { onGoToSettings(); return; }
    lastJD.current = target;
    setResumeData(null);

    const raw = await generate(buildResumePrompt(target, profile, emphasis, deemphasis));
    if (!raw) return;
    try {
      const clean = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
      setResumeData(JSON.parse(clean));
    } catch {
      console.error('ApplyKazi: Failed to parse resume JSON', raw);
    }
  };

  const copyResume = async () => {
    if (!resumeData) return;
    const d = resumeData;
    let txt = d.name + '\n';
    if (d.tagline) txt += d.tagline + '\n';
    const cl = [d.contact?.email, d.contact?.phone, d.contact?.location, d.contact?.linkedin].filter(Boolean);
    if (cl.length) txt += cl.join(' | ') + '\n';
    txt += '\n';
    if (d.summary) txt += 'PROFESSIONAL SUMMARY\n' + d.summary + '\n\n';
    if (d.experience?.length) {
      txt += 'EXPERIENCE\n';
      d.experience.forEach(j => {
        txt += `${j.title}${j.company ? ' | ' + j.company : ''}${j.dates ? ' | ' + j.dates : ''}\n`;
        (j.bullets || []).forEach(b => (txt += '• ' + b + '\n'));
        txt += '\n';
      });
    }
    if (d.education?.length) {
      txt += 'EDUCATION\n';
      d.education.forEach(e => (txt += `${e.school}${e.degree ? ' – ' + e.degree : ''}${e.year ? ' (' + e.year + ')' : ''}\n`));
      txt += '\n';
    }
    if (d.skills?.length) txt += 'SKILLS\n' + d.skills.join(' • ') + '\n\n';
    if (d.certifications?.length) txt += 'CERTIFICATIONS\n' + d.certifications.map(c => '• ' + c).join('\n') + '\n\n';
    if (d.projects?.length) {
      txt += 'PROJECTS\n';
      d.projects.forEach(p => (txt += `${p.name}\n${p.description}\n\n`));
    }
    await navigator.clipboard.writeText(txt.trim());
    setCopyLabel('copied ✓');
    setTimeout(() => setCopyLabel('copy text'), 2200);
  };

  const printResume = () => {
    if (!resumeData) return;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Resume</title>
      <style>${RESUME_DOC_STYLES} body{margin:0;background:#fff}</style></head>
      <body><div class="resume-doc">${buildResumeHTML(resumeData, profile)}</div></body>
      <script>window.onload=()=>{window.print()}<\/script></html>`);
    win.document.close();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, padding: '24px 0 48px' }}>

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <h1 style={{ fontFamily: 'var(--fd)', fontSize: 26, letterSpacing: '-.03em', lineHeight: 1.1 }}>
          Tailor your <em style={{ fontStyle: 'italic', color: 'var(--purple)' }}>resume</em><br />to the role
        </h1>
        {!hasResume ? (
          <Badge color="red" onClick={onGoToSettings}>⚠ No resume</Badge>
        ) : (
          <Badge color="green">✓ Resume loaded</Badge>
        )}
      </div>

      {!profile.openRouterKey && (
        <Notice type="warn">
          ⚠ No API key. <span onClick={onGoToSettings} style={{ color: 'var(--info)', cursor: 'pointer', textDecoration: 'underline' }}>Add it in Settings →</span>
        </Notice>
      )}

      <Notice type="info">
        <span>Paste the JD below. The AI will rewrite your resume to match the role — surfacing the most relevant experience, reframing bullet points with JD keywords, and sharpening your summary — while keeping your structure intact.</span>
      </Notice>

      <div>
        <Label>Job description</Label>
        <textarea rows={6} value={jd} onChange={e => setJd(e.target.value)} placeholder="Paste the job description here…" style={{ width: '100%' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
          <FieldHint>The AI matches your experience to this specific role</FieldHint>
          <CharCount value={jd} />
        </div>
      </div>

      <div>
        <Label optional>Focus areas</Label>
        <FieldRow>
          <FieldGroup>
            <input type="text" value={emphasis} onChange={e => setEmphasis(e.target.value)} placeholder="Skills to emphasise" />
            <FieldHint>e.g. leadership, Python, cloud</FieldHint>
          </FieldGroup>
          <FieldGroup>
            <input type="text" value={deemphasis} onChange={e => setDeemphasis(e.target.value)} placeholder="Things to downplay" />
            <FieldHint>e.g. unrelated internship</FieldHint>
          </FieldGroup>
        </FieldRow>
      </div>

      <Button variant="purple" loading={isLoading} disabled={!jd.trim() || isLoading || !hasResume} onClick={() => doTailor()}>
        {!isLoading && (
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        )}
        {isLoading ? 'Tailoring…' : 'Tailor my resume'}
      </Button>

      {/* Status card while generating */}
      {isLoading && (
        <OutputCard statusLabel="Tailoring…" statusReady={false} statusPurple>
          <span style={{ color: 'var(--text3)', fontStyle: 'italic' }}>Analysing job description and rewriting your resume…</span>
        </OutputCard>
      )}

      {/* Error */}
      {error && !isLoading && (
        <OutputCard statusLabel="Error" statusReady={false}>
          <span style={{ color: 'var(--danger)' }}>{error}</span>
        </OutputCard>
      )}

      {/* Resume output */}
      {isReady && resumeData && (
        <div style={{
          background: 'var(--surface)', border: '1px solid rgba(183,148,244,.2)',
          borderRadius: 'var(--r)', overflow: 'hidden', animation: 'fadeUp .2s ease',
        }}>
          {/* Bar */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '9px 13px', background: 'rgba(183,148,244,.06)', borderBottom: '1px solid rgba(183,148,244,.12)',
          }}>
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--purple)', display: 'flex', alignItems: 'center', gap: 6 }}>
              ✦ Tailored resume
            </span>
            <div style={{ display: 'flex', gap: 5 }}>
              {[
                { label: copyLabel, action: copyResume },
                { label: 'regenerate', action: () => doTailor(true) },
                { label: '⎙ print / PDF', action: printResume },
              ].map(({ label, action }) => (
                <button key={label} onClick={action} style={{
                  padding: '3px 8px', borderRadius: 'var(--rs)', border: '1px solid rgba(183,148,244,.3)',
                  background: 'var(--purple-dim)', color: 'var(--purple)', fontFamily: 'var(--fb)',
                  fontSize: 10, fontWeight: 600, cursor: 'pointer',
                }}>{label}</button>
              ))}
            </div>
          </div>

          {/* Inject resume doc styles + render */}
          <style>{RESUME_DOC_STYLES}</style>
          <div
            className="resume-doc"
            dangerouslySetInnerHTML={{ __html: buildResumeHTML(resumeData, profile) }}
          />
        </div>
      )}
    </div>
  );
};
