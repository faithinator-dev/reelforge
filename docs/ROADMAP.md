# ReelForge roadmap

## Phase 1 — Product foundation and navigation
- [x] Position ReelForge as a universal video editor for every content category.
- [x] Replace gamified menu structure with purposeful Home, AI co-editor, Studio, Projects, Media Library, Exports, Templates and Settings destinations.
- [x] Add AI co-editor prompt workspace and task-specific starting prompts.
- [x] Add content-type metadata to new project briefs.
- [x] Add settings UI for provider choice and export defaults without storing API secrets in the browser.
- [ ] Add dedicated project management (rename, duplicate, archive, delete, search and filters).
- [ ] Replace browser-only timeline session with a versioned durable project document.

## Phase 2 — Real editing foundation
- [ ] Import local media with file hashes, metadata and stable references.
- [ ] Multi-track timeline with drag, trim, split, ripple delete, snapping, track mute/lock and clip ordering.
- [ ] Persistent autosave and project recovery.
- [ ] Program monitor with accurate timeline playback and clip compositing.
- [ ] Inspector for transform, speed, opacity, crop, audio and colour.
- [ ] Keyboard shortcuts, undo/redo and accessibility/reduced-motion support.

## Phase 3 — Local render pipeline
- [ ] Secure browser-to-local-worker bridge with explicit pairing token and origin checks.
- [ ] Worker health/capabilities for FFmpeg and ffprobe.
- [ ] Translate the project timeline to a validated render-job schema.
- [ ] FFmpeg rendering with progress events, cancellation, retry and logs.
- [ ] ffprobe output verification, thumbnail and export bundle.

## Phase 4 — AI co-editor
- [ ] Provider adapter interface (local Ollama-compatible first, optional remote providers).
- [ ] Secrets stored in worker environment/secure config, never in browser storage.
- [ ] Versioned AI edit-plan JSON schema and validation.
- [ ] Brief, script, storyboard and shot-list generation.
- [ ] Transcript-aware rough-cut and silence-removal suggestions.
- [ ] B-roll discovery and approved asset-to-scene mapping.
- [ ] Review/accept/reject individual AI operations with undoable revisions.

## Phase 5 — Speech and audio
- [ ] Whisper local transcription with editable, word-timed captions where supported.
- [ ] Edge TTS voice generation, voice selection and generated-audio timeline assets.
- [ ] Audio waveform, ducking, fade, gain and loudness checks.

## Phase 6 — Motion design and templates
- [ ] HyperFrames composition clips for animated titles, lower thirds and explainers.
- [ ] Reusable templates for podcast, tutorial, ad, documentary, gaming, sports and short-form workflows.
- [ ] Motion graphics controls and preview/export handoff.

## Phase 7 — Production quality and delivery
- [ ] Render queue, progress, cancel/retry and failure diagnostics.
- [ ] Black-frame, duplicate-shot, audio clipping and loudness validation.
- [ ] Export presets for YouTube, Shorts, TikTok, Reels, landscape, square and custom.
- [ ] Captions, thumbnail, script and rights manifest export bundle.

## Release gates
- Local editing must remain useful with no AI provider configured.
- No paid API is mandatory.
- Never upload raw media to Vercel Functions.
- Never execute model-generated shell commands or arbitrary code.
- AI edits are non-destructive and require user approval.
- No automatic publishing or unlicensed asset sourcing.
