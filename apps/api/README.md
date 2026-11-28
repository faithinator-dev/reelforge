# ReelForge API

This is a small Node.js API intended to be deployed as a separate Vercel project with `apps/api` as its Root Directory.

## Routes

- `GET /api/health` — service status and enabled capabilities.
- `GET /api/clips/search?q=developer%20workspace&orientation=portrait&per_page=8` — optional Pexels video search proxy.

## Environment variables

- `PEXELS_API_KEY` — optional; never expose this in frontend code.
- `WEB_ORIGIN` — comma-separated exact frontend origins allowed by CORS.
- `API_PORT` — local development port (default `4100`).

The API does not invoke paid AI services, render video, persist uploaded files, or publish social posts. Do not treat CORS as authentication: if you put a personal provider key behind a public endpoint, add persistent abuse controls before making the endpoint broadly available.

## Local development

From the repository root run `npm run dev:api`.

## Vercel deployment

Create a separate Vercel project from this same repository and set Root Directory to `apps/api`. Add `WEB_ORIGIN` and, only when you have a Pexels key, `PEXELS_API_KEY` in the Vercel environment settings. The API routes are standard Node.js serverless functions.
