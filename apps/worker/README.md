# ReelForge local render worker

The worker performs video rendering on the creator's own computer. It is intentionally separate from Vercel so large video files and CPU-intensive FFmpeg jobs do not run inside request/response serverless functions.

## Requirements

- Node.js 20 or newer
- FFmpeg with `ffmpeg` and `ffprobe` on PATH
- Source footage you own or are licensed to use

## Commands

From the repository root:

```bash
npm run render:check
node apps/worker/src/cli.js render examples/sample-job.json
```

The sample job expects you to place your own clips in `examples/assets/` and update the JSON paths. The renderer supports clip trimming, vertical/square/landscape output dimensions, optional narration, optional low-volume music, and timed ASS captions. It does not publish videos.

The first renderer is deliberately a straight-cut editor. Transitions, automated speech recognition, shot ranking, and a visual timeline editor are later milestones.
