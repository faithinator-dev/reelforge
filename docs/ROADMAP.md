# Roadmap

## Foundation — v0.1.0 (current)

- [x] Premium dark creator dashboard and responsive navigation shell.
- [x] Create and save production briefs in localStorage.
- [x] Copy brief JSON.
- [x] Separate Vercel-ready web and API folders.
- [x] Optional Pexels video search endpoint.
- [x] Local FFmpeg straight-cut renderer.
- [x] Product, architecture, deployment, and rights documentation.

## V0.2 — Media discovery and project editing

- [x] Media-library screen with optional Pexels search results.
- [x] Save candidate references with provider IDs, creator details, source links, and license notes.
- [ ] Local file import and source-file hashing.
- [ ] Edit a project's narration script and scene list.
- [ ] Build an asset-to-scene mapping UI.
- [ ] Add a preview/contact-sheet generator.

## V0.3 — Editing quality

- [ ] Branded intro/outro and reusable templates.
- [ ] Better transitions and carefully controlled motion effects.
- [ ] Animated caption styles and safe-area guides.
- [ ] Audio ducking, loudness checks, and silence detection.
- [ ] Subtitle timing editor and caption corrections.

## V0.4 — Local automation

- [ ] Local worker dashboard and browser-to-worker handoff.
- [ ] Job queue, progress updates, cancellation, retry, and render logs.
- [ ] `ffprobe`-based output verification.
- [ ] Black-frame, duplicate-shot, and audio validation.
- [ ] Export bundle: MP4, thumbnail, captions, script, and rights manifest.

## V0.5 — Optional local intelligence

- [ ] Local speech-to-text adapter, if machine resources allow.
- [ ] Rule-based clip ranking by orientation, duration, resolution, and query match.
- [ ] Optional local model integration, disabled by default.
- [ ] More style presets and per-platform export profiles.

## Release gate

Every release must preserve: no paid API requirement, no automatic publishing, no unlicensed source scraping, and a visible manual review step.
