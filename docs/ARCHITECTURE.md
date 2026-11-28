# Architecture

## Deployment boundaries

ReelForge is a small monorepo with three independently responsible pieces:

- `apps/web`: static browser UI. It can be deployed as its own Vercel project.
- `apps/api`: lightweight Node.js endpoints. It can be deployed as a second Vercel project.
- `apps/worker`: local process on the creator's computer. It runs FFmpeg and handles large media files.

The web/API separation is a deployment boundary, not a reason to introduce microservices. Both apps live in one repository and have separate Vercel Root Directory settings.

## Why rendering is local

Video rendering is CPU-heavy, media files are large, and serverless filesystems are not durable storage. Vercel Functions are request/response compute with duration and bundle limits; a long-running media pipeline should not be designed as a normal function request. The local worker avoids serverless timeouts, large request bodies, and cloud storage bills.

The API is limited to short metadata operations such as health checks and clip search. It must not accept raw video uploads or run FFmpeg.

## V1 data flow

```text
Browser dashboard
   │
   ├── localStorage: briefs and saved candidate references
   │
   └── HTTPS ──> Vercel API
                   ├── health
                   └── optional Pexels search proxy

Creator's computer
   ├── local project folder / source media
   ├── JSON render job
   └── FFmpeg worker ──> draft MP4 + captions + report
                              │
                              └── human review / manual platform upload
```

## Data ownership

V1 keeps project briefs in browser local storage and source media in creator-managed local folders. The application does not upload video assets to a database or object store. This is cheap and private but means browser local storage does not sync between devices and can be cleared by the browser.

## API contract

### `GET /api/health`

Returns API version, optional provider capability, and manual-publishing status.

### `GET /api/clips/search?q={query}&orientation={portrait|landscape|square}&per_page={1..12}&page={1..100}`

Searches Pexels only when `PEXELS_API_KEY` is configured. It returns provider IDs, source links, creator names/links, thumbnail, duration, dimensions, and a preferred video file URL. The browser must preserve source and creator details in its saved manifest.

The API must not return the provider key. CORS is an origin policy, not authentication. Before this endpoint is exposed to unknown users, add durable request throttling and abuse monitoring or keep the API personal-use only.

## Render-job contract

A render job is a JSON file stored beside the local media files. The worker accepts relative media paths and rejects paths outside the job directory. It currently supports:

- One to twenty input clips.
- In/out trims.
- Configurable output dimensions and frame rate.
- Optional narration track.
- Optional background music with a conservative volume cap.
- Timed ASS captions.
- H.264/AAC MP4 output.

The current renderer makes straight cuts. Transitions, automatic shot scoring, voice detection, and a rendered contact sheet are future work.

## Future persistence option

If cross-device projects become necessary, add a database only after the core local pipeline works. A free-tier database may be evaluated, but the core app must remain usable without it. Do not make a database or hosted video bucket a V1 requirement.

## Future worker/API coordination

If a cloud queue is later required, use an explicit worker-polling contract and durable job store. Do not attempt to keep a Vercel function alive while FFmpeg renders. The local worker must remain the default zero-cost path.
