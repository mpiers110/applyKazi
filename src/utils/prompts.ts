import { Profile, Tone } from '../types';

export function buildEmailPrompt(
  jd: string,
  profile: Profile,
  tone: Tone,
  strength: string,
  extra: string
): string {
  let ctx = '';
  if (profile.name) ctx += `Full name: ${profile.name}\n`;
  if (profile.role) ctx += `Target role: ${profile.role}\n`;
  if (profile.email) ctx += `Email: ${profile.email}\n`;
  if (profile.phone) ctx += `Phone: ${profile.phone}\n`;
  if (profile.location) ctx += `Location: ${profile.location}\n`;
  if (profile.linkedin) ctx += `LinkedIn/Portfolio: ${profile.linkedin}\n`;
  if (profile.extraInfo) ctx += `Always mention: ${profile.extraInfo}\n`;

  const resumePart = profile.resume
    ? `\n=== APPLICANT RESUME ===\n${profile.resume}\n=== END RESUME ===`
    : '(No resume provided — write a strong, specific email from the JD requirements alone.)';

  return `You are an expert job application email writer.

APPLICANT PROFILE:
${ctx || '(Not provided)'}

RESUME / EXPERIENCE:
${resumePart}

${strength ? 'Key strength to highlight: ' + strength : ''}
${extra ? 'Additional note: ' + extra : ''}

TONE: ${tone}
SIGN-OFF: ${profile.signature || 'Best regards'}
SIGN-OFF NAME: ${profile.name || '[Your Name]'}

INSTRUCTIONS:
- First line must be: Subject: [compelling, specific subject line]
- Blank line, then full email body
- Hook the hiring manager in the very first sentence
- 2–3 body paragraphs: directly match specific JD requirements to the applicant's actual experience
- Close with enthusiasm and a clear call to action; sign off with the applicant's name
- Under 320 words total
- Human, confident, specific — never generic or template-like
- No placeholder brackets in the final output
- Output ONLY the email text. No preamble, no commentary.

JOB DESCRIPTION:
${jd}`;
}

export function buildResumePrompt(
  jd: string,
  profile: Profile,
  emphasis: string,
  deemphasis: string
): string {
  let profileCtx = '';
  if (profile.name) profileCtx += `Name: ${profile.name}\n`;
  if (profile.email) profileCtx += `Email: ${profile.email}\n`;
  if (profile.phone) profileCtx += `Phone: ${profile.phone}\n`;
  if (profile.location) profileCtx += `Location: ${profile.location}\n`;
  if (profile.linkedin) profileCtx += `LinkedIn/Portfolio: ${profile.linkedin}\n`;
  if (profile.role) profileCtx += `Current/target title: ${profile.role}\n`;

  return `You are an expert resume writer and career coach. Rewrite and tailor the applicant's resume to better match the job description.

RULES:
1. Preserve ALL sections from the original resume
2. Do NOT invent experience, credentials, or companies
3. Reframe existing bullet points using JD keywords
4. Reorder bullets within each job to lead with most relevant achievements
5. Rewrite the professional summary to speak directly to this role
6. Adjust skills section to front-load skills mentioned in the JD
7. Keep dates, company names, and job titles exactly as in the original
8. Keep total length comparable to the original
${emphasis ? `9. Emphasise: ${emphasis}` : ''}
${deemphasis ? `10. Downplay or briefly mention: ${deemphasis}` : ''}

APPLICANT CONTACT INFO:
${profileCtx}

ORIGINAL RESUME:
${profile.resume}

JOB DESCRIPTION:
${jd}

OUTPUT FORMAT — respond with ONLY valid JSON, no markdown fences:
{
  "name": "Full Name",
  "tagline": "One-line professional title tailored to this role",
  "contact": { "email": "...", "phone": "...", "location": "...", "linkedin": "..." },
  "summary": "2-3 sentence professional summary tailored to this role",
  "experience": [{ "title": "...", "company": "...", "dates": "...", "bullets": ["..."] }],
  "education": [{ "degree": "...", "school": "...", "year": "..." }],
  "skills": ["..."],
  "certifications": ["..."],
  "projects": [{ "name": "...", "description": "..." }]
}

Only include sections that exist in the original resume. Output ONLY the JSON.`;
}
