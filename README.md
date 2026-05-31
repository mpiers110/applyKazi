<a href="https://extension.js.org" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/Powered%20by%20%7C%20Extension.js-0971fe" alt="Powered by Extension.js" align="right" /></a>

# ApplyKazi

> **Personal use only.** This extension is not an officially published product. It is a self-hosted tool you install manually in your own browser. See the [Security](#security) section before you begin.

ApplyKazi is a Chrome extension that uses AI to write tailored job application emails and reformat your resume to match a specific role. You paste a job description, and it does the rest — pulling from your saved profile and resume to generate something specific to you, not a generic template.

---

## Table of Contents

- [Before You Install — Read This](#before-you-install--read-this)
- [Security](#security)
- [How It Works](#how-it-works)
- [Installation](#installation)
- [First-Time Setup](#first-time-setup)
- [Using the Extension](#using-the-extension)
- [Troubleshooting](#troubleshooting)

---

## Before You Install — Read This

This extension is built for **personal use**. It is not published on the Chrome Web Store. You are installing it in Developer Mode, which means:

- Chrome will show a warning that the extension is unpackaged — this is expected and normal for self-installed tools
- The extension only runs in your browser, on your device
- No data is sent to any server other than the AI provider you configure (OpenRouter or Anthropic directly)
- Your resume and profile are stored locally in your browser — they never leave your device

If you share this extension with someone else, they will need to follow this same installation process on their own machine. Do not distribute the built files to people you do not trust — they would be running code on their browser.

---

## Security

Read this section carefully. It is short and important.

### What is stored on your device

The extension saves the following to `chrome.storage.local` — a sandboxed storage area that only this extension can access:

- Your name, email, phone, location, LinkedIn URL
- Your resume text
- Your AI API key
- Your EmailJS credentials (if you configure email sending)

None of this is synced to the cloud. It stays in your browser on your machine.

### Your API key

This is the most sensitive piece of information the extension handles.

**What it is used for:** Every time you generate an email or tailor a resume, the extension sends your prompt and resume text to the AI provider using your key.

**What could go wrong:**

- If someone has physical access to your machine and opens Chrome DevTools > Application > Storage, they can read your API key in plain text. Treat your machine accordingly.
- If you install a malicious Chrome extension alongside this one, and that extension has the `storage` permission, it could potentially read your key. Only install extensions from sources you trust.
- This extension does not encrypt your key at rest. This is a known trade-off of browser-based tools. The same limitation applies to extensions like GitHub Copilot, Grammarly, and others that store credentials locally.

**What to do to protect yourself:**

1. Set a **spending limit** on your API key. On OpenRouter: dashboard > account > limits. Set a monthly cap you are comfortable losing if the key were ever compromised.
2. Do not use an API key that has access to anything other than inference. Create a dedicated key for this extension.
3. If you ever suspect your key has been exposed, rotate it immediately from the provider dashboard and update it in Settings.

### Your resume and personal data

Your resume text and personal details are stored locally and are only ever sent to the AI provider as part of the generation prompt. They are not sent anywhere else. The AI provider (OpenRouter) may log prompts for safety monitoring and you can check their privacy policy if this concerns you.

### Email sending (EmailJS)

If you configure the email sending feature, your EmailJS credentials are also stored locally. When you send an email, it goes through EmailJS's servers to your Gmail. EmailJS handles the SMTP relay and you can review their privacy policy at emailjs.com. This feature is entirely optional. You can always just copy the generated email and paste it yourself.

---

## How It Works

The extension has three parts:

**Popup launcher** - click the ApplyKazi icon in your Chrome toolbar. A small panel appears with two buttons: write an email, or tailor your resume. Clicking either opens the side panel.

**Side panel** - the main workspace. It opens alongside any webpage (useful when you have a job listing open in the same tab). It has three pages:

- **Email** - paste a job description, choose a tone, optionally add a key strength or extra context, then generate. The AI reads your saved resume and profile to write something specific to you. You can copy the result or send it directly if you have EmailJS set up.
- **Resume** - paste a job description and the AI rewrites your resume to match the role. It reorders bullet points, injects keywords from the JD, and rewrites your summary - without inventing experience you do not have. The output renders as a formatted document you can print or save as PDF.
- **Settings** - where you save your profile, paste your resume, add your API key, and optionally configure EmailJS.

**Everything runs in your browser.** The only outbound requests are

No analytics, no tracking, no backend.

---

## Installation

### Step 1 — Clone the repo

```bash
git clone <repo-url>
cd applykazi
```

### Step 2 — Build the extension

Open a terminal in the extracted folder and run:

```bash
pnpm install
pnpm build
```

This creates a `dist/` folder. That is what you will load into Chrome.

### Step 3 — Load into Chrome

1. Open Chrome and go to `chrome://extensions`
2. Turn on **Developer mode** using the toggle in the top-right corner
3. Click **Load unpacked**
4. Navigate to the `dist/` folder inside your extracted directory and select it
5. ApplyKazi should now appear in your extensions list

### Step 4 — Pin the extension

Click the extension icon in the Chrome toolbar, find ApplyKazi, and click the pin icon. This keeps the ApplyKazi icon visible in your toolbar so you can open it quickly.

### Updating

When you receive an updated version of the extension:

1. Replace the files in your folder with the new ones
2. Run `pnpm install && pnpm build` again
3. Go to `chrome://extensions` and click the refresh icon on the ApplyKazi card

---

## First-Time Setup

Click the ApplyKazi icon → open the side panel → go to **Settings**.

### 1. Add your API key

Get an OpenRouter key at [openrouter.ai/keys](https://openrouter.ai/keys) (recommended — access to multiple models).

Paste it into the **API Key** field. Set a spending limit on the provider dashboard before you do this.

Choose any available open AI model from the dropdown.

### 2. Fill in your profile

Add your name, email, location, and LinkedIn URL. These get injected into generated emails automatically — you will not have to type them every time.

### 3. Paste your resume

In the **Resume content** field, paste your full resume as plain text. No formatting needed — just the raw text. The more complete it is, the better the AI can tailor both emails and resumes.

This is the most important step. The AI uses this as the source of truth for your experience. If it is thin, the output will be generic.

### 4. Save

Click **Save settings**. A green confirmation will flash. Your data is now stored locally.

### 5. (Optional) Configure email sending

If you want to send application emails directly from the extension without copy-pasting:

1. Sign up free at [emailjs.com](https://emailjs.com) — 200 emails/month on the free tier
2. Connect your Gmail account under Email Services
3. Create a template with these exact variables: `{{to_email}}` `{{subject}}` `{{message}}` `{{from_name}}`
4. Copy your Public Key, Service ID, and Template ID into the Settings page
5. Click **Test connection** to confirm it works

---

## Using the Extension

### Writing an application email

1. Open a job listing in Chrome
2. Click the ApplyKazi icon → **Write application email** (or just open the side panel and go to Email)
3. Paste the full job description into the text area — the more detail the better
4. Optionally add a key strength to highlight and any extra context (referral name, portfolio link, etc.)
5. Select a tone
6. Click **Generate email**
7. Read the output. If you want a different angle, click **regenerate**
8. Copy it, or click **send email** to open the send panel

### Tailoring your resume

1. Go to the **Resume** tab in the side panel
2. Paste the job description
3. Optionally specify skills to emphasise or things to downplay
4. Click **Tailor my resume**
5. The output renders as a formatted resume document
6. Click **print / save PDF** to open a print-ready version in a new tab — use your browser's print dialog and select "Save as PDF"
7. Or click **copy text** to get plain text you can paste into a Word doc

### Tips

- Keep your resume in Settings up to date. The AI is only as good as what you give it.
- For emails, paste the entire job description — including requirements, responsibilities, and company description. Do not summarise it.
- If the generated email is too long, switch tone to **Concise** and regenerate.
- The resume tailor preserves your actual experience. It will not invent jobs or credentials. If a role requires something you genuinely do not have, the output will reflect that honestly.

---

## Troubleshooting

**The side panel does not open**
Make sure the extension is loaded and enabled at `chrome://extensions`. Try clicking the toolbar icon directly rather than through the popup.

**"No API key" warning**
Go to Settings and make sure your key is saved. The key must start with `sk-or-` (OpenRouter).

**Generation fails with an error**
Check that your API key is valid and has remaining credits. Open DevTools (F12) → Console to see the exact error message.

**Email sending fails**
Double-check that your EmailJS template uses exactly `{{to_email}}`, `{{subject}}`, `{{message}}`, and `{{from_name}}` as variable names. Run the connection test in Settings with your own email address first.

**The extension disappeared from Chrome**
Chrome sometimes disables unpacked extensions after updates. Go to `chrome://extensions` and re-enable it, or reload it using **Load unpacked** again.

**Changes I made in Settings are not saving**
Make sure you click **Save settings** — changes are not auto-saved.

---

_ApplyKazi is a personal tool. Use it responsibly. Do not misrepresent your experience in job applications — the AI tailors what you have, it does not fabricate._
