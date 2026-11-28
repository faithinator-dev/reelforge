# Development guide

## Prerequisites

- Node.js 20+
- Git
- FFmpeg for local renders ([official download guidance](https://ffmpeg.org/download.html))
- A browser with local storage and clipboard support

On Windows, after installing FFmpeg, open a new PowerShell terminal and verify:

```powershell
ffmpeg -version
ffprobe -version
```

Both commands should print a version rather than a “not recognized” error. If not, add the FFmpeg `bin` directory to your Windows PATH and reopen the terminal.

## Run the web app

```bash
npm run dev:web
```

Open `http://localhost:3000`.

## Run the API

```bash
npm run dev:api
```

The local API runs on `http://localhost:4100`.

## Configure Pexels (optional)

Copy `.env.example` to `.env` and set `PEXELS_API_KEY`. The current local server does not load `.env` automatically, so export the variable in your shell before starting the API, or use a local environment loader later. Never add the key to `apps/web/config.js` or commit it.

PowerShell example:

```powershell
$env:PEXELS_API_KEY="your-key"
npm run dev:api
```

## Run the renderer

```bash
npm run render:check
node apps/worker/src/cli.js render examples/sample-job.json
```

Put clips in `examples/assets/` and use only media you own or are licensed to use. Update the JSON paths before rendering.

## Useful test endpoints

```text
GET http://localhost:4100/api/health
GET http://localhost:4100/api/clips/search?q=developer%20desk&orientation=portrait
```

The clip endpoint returns a clear `PROVIDER_NOT_CONFIGURED` response when no Pexels key is configured; this is expected and does not block local footage workflows.

## Coding conventions

- Plain JavaScript; no TypeScript in this project.
- Prefer Node.js built-ins in the API and worker.
- Keep provider adapters isolated from UI and rendering logic.
- Validate all user-supplied file paths and render-job fields.
- Do not execute AI-generated shell commands.
- Keep every third-party asset's provider, creator, source URL, license, download date, and intended usage in a rights manifest.
- Never add a social publishing integration to the first release.
