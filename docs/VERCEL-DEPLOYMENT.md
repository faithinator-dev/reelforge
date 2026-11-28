# Vercel deployment

ReelForge uses one Git repository and two Vercel projects. Vercel supports connecting multiple projects to one monorepo by setting a Root Directory for each project.

## Project A — Web

1. Import the `reelforge` Git repository into Vercel.
2. Set Project Name to `reelforge-web`.
3. Set Root Directory to `apps/web`.
4. Framework Preset: Other (static site).
5. No build command is required.
6. Output Directory: `.` if the dashboard asks for one.
7. Deploy.

The frontend is plain HTML/CSS/JavaScript and does not need a build step.

## Project B — API

1. Import the same Git repository again as a new Vercel project.
2. Set Project Name to `reelforge-api`.
3. Set Root Directory to `apps/api`.
4. Framework Preset: Other / Node.js functions.
5. No custom build command is required.
6. Add environment variables:
   - `WEB_ORIGIN` = the exact deployed web URL (for example `https://reelforge-web.vercel.app`).
   - `PEXELS_API_KEY` = optional key, only if you already have one.
7. Deploy.

The API route files are in `apps/api/api/`:

- `/api/health`
- `/api/clips/search`

## Connect the web project to the API

After the API deploys, edit `apps/web/config.js`:

```js
window.REELFORGE_CONFIG = {
  API_BASE_URL: "https://your-reelforge-api.vercel.app"
};
```

Commit and push the change; Vercel will redeploy the web project.

## Local test before deploy

```bash
npm run dev:web
npm run dev:api
```

Open the web app and visit `http://localhost:4100/api/health` separately to confirm the API is responding.

## Important deployment boundary

Do not place FFmpeg rendering inside `apps/api`. Vercel Functions have bounded execution duration, memory, deployment bundle size, and request/response limits. The API handles small metadata requests only. The local worker handles video files and renders on the creator's computer.

## Hobby plan note

The free Hobby plan is intended for personal, non-commercial use under Vercel's current terms. Confirm current eligibility before using it for a monetized or commercial service.
