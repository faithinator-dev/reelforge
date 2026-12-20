# ReelForge

**A local-first, general-purpose video editing and production studio.**

ReelForge is an AI-assisted, local-first video editing platform for short-form and long-form video, podcasts, tutorials, ads, documentaries, music, gaming and every other creator workflow. It combines a professional timeline editor with an AI co-editor, while keeping media processing local and final creative approval with the user.

> Status: `0.1.0` foundation. The product shell now includes purposeful Home, AI co-editor, Studio, Projects, Media Library, Exports, Templates and Settings workspaces. The AI prompt currently saves a project brief; it does not yet call a model. Optional stock search and the first local FFmpeg renderer exist, while the secure worker bridge, AI provider adapters, Whisper, Edge TTS and HyperFrames integration remain planned.

## Product principles

1. **No paid AI dependency.** V1 does not require OpenAI, paid TTS, paid transcription, or paid stock services.
2. **Local-first rendering.** FFmpeg runs on the creator's computer, not in Vercel Functions.
3. **Rights-aware sourcing.** Only owned footage or assets with a compatible license/permission belong in a render.
4. **Human approval.** A finished export is never published automatically.
5. **Separate deployments.** `apps/web` and `apps/api` can be deployed as separate Vercel projects from this monorepo.
6. **JavaScript-first.** No TypeScript, React, or paid external service is required by the starter.

## What works in this foundation

- Premium dark, content-category-neutral creator workspace with responsive layout.
- Create and save production briefs in browser local storage.
- Copy a production brief as JSON.
- Media-library screen with optional Pexels video search and Unsplash photo discovery (requires provider keys).
- Node.js API with health and Pexels video-search endpoints.
- Local FFmpeg worker for straight-cut assembly, optional narration/music, and timed ASS captions.
- Optional local Whisper transcription using faster-whisper on CPU (tiny model, INT8), with timestamped JSON output.
- Resolve-inspired universal editing workstation with media bin, program monitor, multi-track timeline, inspector, command search, and engine setup surface.
- AI co-editor workspace with task-specific prompt starters, provider selection preferences, and a transparent provider-not-connected state.
- Content-type metadata for general video, YouTube, short-form social, podcasts, tutorials, ads, documentaries, music, gaming and events.
- Architecture, deployment, zero-cost, rights, and implementation documentation.

## Requirements

- Node.js 20 or newer (Node 22/24 recommended).
- FFmpeg installed locally for rendering.
- A modern browser.
- Optional: a Pexels API key for video search and an Unsplash Access Key for photo search. The app still works without either key.

## Run locally

Open a terminal in the repository root:

```bash
npm run dev
```

Then open:

- Web app: `http://localhost:3000`
- API health: `http://localhost:4100/api/health`

The first version stores production briefs in your browser. It does not upload projects or media to a cloud database.

## Check FFmpeg

```bash
npm run render:check
```

## Try the local renderer

Copy your own/licensed clips into `examples/assets/`, update `examples/sample-job.json`, then run:

```bash
node apps/worker/src/cli.js render examples/sample-job.json
```

The output will be written to `examples/output/first-cut.mp4`.

## Vercel deployment

Create two Vercel projects from the same Git repository:

| Vercel project | Root Directory | Purpose |
|---|---|---|
| ReelForge Web | `apps/web` | Static frontend |
| ReelForge API | `apps/api` | Node.js serverless API |

Deploy the API first, then edit `apps/web/config.js` and set `API_BASE_URL` to the API deployment URL. Set the API's `WEB_ORIGIN` environment variable to the exact frontend origin. Add `PEXELS_API_KEY` for Pexels video search and `UNSPLASH_ACCESS_KEY` for Unsplash photo search. Keep both keys only in the API project's server-side environment variables; never put them in web config or frontend code.

See [Vercel deployment](docs/VERCEL-DEPLOYMENT.md).

## Zero-cost position

The codebase has no paid API requirement. Local FFmpeg is free and open source. Pexels advertises its API as free, but its help centre currently says new API-key issuance is paused; Pexels search is therefore optional and must not block local-media workflows. Vercel's Hobby plan is free for personal projects, but its policy restricts it to non-commercial use. Check the current terms before using the hosted app for a commercial operation.

See [Free stack and service limits](docs/FREE-STACK.md).

## Documentation

- [Product specification](docs/PRODUCT.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Universal studio and engine integration plan](docs/UNIVERSAL-STUDIO.md)
- [Development guide](docs/DEVELOPMENT.md)
- [Free stack and service limits](docs/FREE-STACK.md)
- [Vercel deployment](docs/VERCEL-DEPLOYMENT.md)
- [Copyright and asset rights](docs/RIGHTS-AND-COPYRIGHT.md)
- [Roadmap](docs/ROADMAP.md)
- [Security notes](docs/SECURITY.md)
- [GitHub repository setup](docs/GITHUB-SETUP.md)

## Repository structure

```text
reelforge/
├── apps/
│   ├── web/          # Static dashboard (HTML/CSS/vanilla JS)
│   ├── api/          # Separate Vercel Node.js API
│   └── worker/       # Local FFmpeg render worker
├── docs/             # Product and engineering documentation
├── examples/         # Example render job (bring your own media)
├── scripts/          # Local development helpers
├── .env.example
└── package.json
```

## Current boundaries

- No automatic upload or publishing.
- No scraping from social platforms.
- No downloading arbitrary creator uploads.
- No paid AI model or cloud-render dependency. Local AI is the preferred direction; remote providers are optional.
- No cloud media storage or user authentication in V1.
- The local renderer currently uses straight cuts; the full multi-track export pipeline is not connected to the browser editor yet.
- The AI co-editor is a UI and brief-preparation surface today; provider-backed AI edit plans are not yet implemented.
- Whisper transcription has a basic local CLI implementation, but it has not yet been run against your computer or media. Edge TTS and HyperFrames remain planned integrations.

## License

MIT. Third-party clips, sounds, fonts, and other media retain their own licenses; the repository license does not grant rights to those assets.
