# ReelForge local worker

The local worker runs video tools on the creator's computer. It stays separate from Vercel so large media files and CPU-heavy rendering do not run inside serverless functions.

## Requirements

- Node.js 20 or newer
- FFmpeg and FFprobe on PATH for video rendering
- Source footage you own or are licensed to use

## Check your computer

From the repository root:

```bash
npm run render:check
```

The check reports which tools are ready:

- FFmpeg and FFprobe are required for rendering.
- Python, Ollama and faster-whisper are optional AI tools.
- Missing optional tools do not stop the app from opening.

## Render a video

```bash
node apps/worker/src/cli.js render examples/sample-job.json
```

Place your own clips in `examples/assets/` and update the JSON paths first.

## Keep it simple

The worker uses small JavaScript files and Node.js built-ins. Each file should have one clear job. New engines should be added only when a working feature needs them.

The current renderer supports straight cuts, clip trimming, vertical/square/landscape output, optional narration, optional low-volume music, and timed ASS captions. It does not yet connect to the browser timeline or publish videos.
