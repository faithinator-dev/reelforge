# ReelForge architecture

## Components
- `apps/web`: static vanilla JavaScript interface for Home, AI co-editor, Studio, Projects, Media Library, Exports, Templates and Settings.
- `apps/api`: lightweight hosted metadata endpoints such as health and optional stock search. It must not accept raw video uploads or run FFmpeg.
- `apps/worker`: local Node.js process on the creator's computer. It owns media files, FFmpeg rendering, Whisper, Edge TTS, HyperFrames rendering handoff and local AI provider adapters.

The web/API separation is a deployment boundary, not a reason to create unnecessary microservices. The local worker is the trusted boundary for local media and CPU-intensive work.

## Data flow
```text
Browser UI
  ├── Project documents / edit decisions
  ├── AI co-editor prompt
  │      └── Local worker AI adapter
  │             ├── local model (preferred)
  │             └── optional remote provider (explicit opt-in)
  │                    └── validated edit proposal JSON
  ├── Optional hosted API ──> stock metadata/search only
  └── Local worker bridge
         ├── media probe / stable local asset IDs
         ├── Whisper transcription ──> caption clips
         ├── Edge TTS ──> narration audio assets
         ├── HyperFrames ──> motion composition assets
         └── FFmpeg / ffprobe ──> render queue ──> MP4 + captions + report
```

## AI safety and project integrity
AI models produce schema-validated proposals, not executable commands. The worker validates every operation against the active project revision, known media IDs, permitted file roots and allowed operation types. The browser previews the proposed changes; users can accept/reject individual operations. Applying changes creates a new undoable revision. Original media files are immutable.

Never expose provider API keys in frontend code, browser localStorage, URL query strings or logs. Store provider secrets in local worker environment or secure OS-backed configuration. Remote inference is opt-in and should disclose the exact text/media being sent. Local model support is preferred but optional due to device resource constraints.

## Why rendering is local
Video rendering is CPU-heavy and media files are large. Vercel Functions are not a durable long-running rendering environment. The local worker avoids serverless timeouts, large request bodies and cloud storage costs. Do not run FFmpeg, Whisper or heavy media processing in a Vercel Function.

## Worker bridge security
The browser-to-worker bridge must bind to loopback by default, require a one-time pairing token, validate the requesting origin, reject arbitrary filesystem paths, enforce project-root boundaries, limit concurrent jobs and expose only allow-listed operations. Do not expose the worker directly to the public internet.

## Data ownership and persistence
Use a versioned project document with stable project and media IDs, timeline tracks, clips, transforms, effects, captions, audio settings, render profile and edit history. Persist source references as local paths managed by the worker, not browser object URLs. Browser localStorage may cache UI preferences and lightweight metadata but must not be the authoritative media/project store. Add cross-device sync only after the local editing pipeline is stable.

## Hosted API contract
Hosted API is limited to short metadata operations such as health checks and optional stock search. It must not receive raw media or AI provider secrets. Provider keys for remote AI stay in the worker's secure configuration, not the public static frontend.

## Render-job contract
The worker converts a validated project timeline into a render plan. It probes inputs, validates paths, compiles FFmpeg filtergraphs, mixes audio, renders captions and motion assets, emits progress, supports cancellation and verifies output with ffprobe. HyperFrames compositions are rendered as explicit timeline assets and then composed/muxed with the final project render.

## Future collaboration
If cloud collaboration or remote queues become necessary, add explicit authentication and a durable job store. Do not keep a serverless function alive while media renders. Local-first editing remains the baseline.
