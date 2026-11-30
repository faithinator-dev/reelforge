# ReelForge API

This is a small Node.js API intended to be deployed as a separate Vercel project with `apps/api` as its Root Directory.

## Routes

- `GET /api/health` — service status and enabled capabilities.
- `GET /api/clips/search?q=developer%20workspace&orientation=portrait&per_page=8` — Pexels video search with Pixabay video fallback.
- `GET /api/pixabay/search?q=cinematic%20city&type=image` — Pixabay image search (`type=video` also supported).

## Environment variables

- `PEXELS_API_KEY` — optional primary video provider key; never expose this in frontend code.
- `PIXABAY_API_KEY` — optional image and video provider key; required for Pixabay search and Pexels fallback. Keep it server-side only. Pixabay results are cached for 24 hours; search results display Pixabay source attribution.
- `WEB_ORIGIN` — comma-separated exact frontend origins allowed by CORS.
- `API_PORT` — local development port (default `4100`).

The API does not invoke paid AI services, render video, persist uploaded files, or publish social posts. Do not treat CORS as authentication: if you put a personal provider key behind a public endpoint, add persistent abuse controls before making the endpoint broadly available.

## Local development

From the repository root run `npm run dev:api`.

## Vercel deployment

Create a separate Vercel project from this same repository and set Root Directory to `apps/api`. Add `WEB_ORIGIN`, and add `PIXABAY_API_KEY` plus `PEXELS_API_KEY` (if available) in the Vercel environment settings. Rotate any API key that has been pasted into a public chat or committed to source control before adding it. The API routes are standard Node.js serverless functions.
