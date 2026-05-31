/** @type {import('extension').FileConfig} */
// Extension.js uses a fresh profile on every run.
// Prefer that default? Remove the profile config below.
const profile = (name) => `./dist/extension-profile-${name}`;

export default {
  browser: {
    chrome: { profile: profile("chrome") },
    chromium: { profile: profile("chromium") },
    edge: { profile: profile("edge") },
    firefox: { profile: profile("firefox") },
    "chromium-based": { profile: profile("chromium-based") },
    "gecko-based": { profile: profile("gecko-based") },
  },
  // ── Entry points ──────────────────────────────────────────
  sidebar: {
    page: "./src/sidebar/index.html",
    scripts: ["./src/sidebar/scripts.tsx"],
  },
  popup: {
    page: "./src/popup/index.html",
    scripts: ["./src/popup/scripts.ts"],
  },
  background: {
    scripts: ["./src/background.ts"],
    type: "module",
  },
  // ── TypeScript / JSX via extension.js built-in transform ──
  typescript: true,
  jsx: "react",
};
