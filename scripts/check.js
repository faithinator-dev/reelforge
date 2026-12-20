const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const root = path.resolve(__dirname, "..");
const checks = [
  "apps/web/index.html",
  "apps/web/main.js",
  "apps/web/styles.css",
  "apps/api/api/health.js",
  "apps/api/api/clips/search.js",
  "apps/api/api/pixabay/search.js",
  "apps/api/api/photos/search.js",
  "apps/api/api/photos/download.js",
  "apps/api/src/clip-search.js",
  "apps/api/src/pixabay-search.js",
  "apps/api/src/unsplash-search.js",
  "apps/api/src/unsplash-download.js",
  "apps/web/unsplash.js",
  "apps/api/src/server.js",
  "apps/worker/src/cli.js",
  "apps/worker/src/render.js",
  "apps/worker/python/transcribe.py",
  "docs/ARCHITECTURE.md",
  "docs/VERCEL-DEPLOYMENT.md"
];
let failed = false;
for (const entry of checks) {
  const full = path.join(root, entry);
  const exists = fs.existsSync(full);
  console.log(`${exists ? "✓" : "✗"} ${entry}`);
  if (!exists) { failed = true; continue; }
  if (entry.endsWith(".js")) {
    const result = spawnSync(process.execPath, ["--check", full], { encoding: "utf8" });
    if (result.status !== 0) {
      failed = true;
      console.error(result.stderr || `Syntax check failed: ${entry}`);
    }
  }
}
if (failed) process.exitCode = 1;
