# Product specification — ReelForge

## Product vision
ReelForge is an AI-assisted, local-first video editing and production platform for every kind of video: short-form social clips, long-form YouTube, podcasts, interviews, tutorials, ads, product demos, documentaries, travel, sports, music videos, gaming and motion explainers. It combines a professional nonlinear editor with an AI co-editor that proposes editable work rather than taking creative control away from the creator.

## Product navigation — every destination has a job
- **Home:** start a project, resume recent work and see local production readiness.
- **AI co-editor:** describe an outcome; get help with story structure, scripts, rough-cut decisions, captions, B-roll plans, narration and motion graphics.
- **Studio:** professional editing workspace with media bin, program monitor, multi-track timeline and contextual inspector.
- **Projects:** find, reopen, duplicate and organise editable projects.
- **Media library:** import and organise local footage; discover optional stock references while preserving source and licensing information.
- **Exports:** monitor render jobs, inspect output reports and access completed exports.
- **Templates & styles:** reusable project formats, title systems, caption looks and motion compositions.
- **Settings:** configure AI providers, local worker engines, privacy, project defaults and export preferences.

No menu item should be a dead-end placeholder. If a capability is not connected yet, the page must explain its role, current readiness and next setup step.

## Core creation workflow
1. Start from a prompt, a blank timeline, a template or imported footage.
2. Choose a content type and delivery format, or leave the project general-purpose.
3. Let the AI co-editor propose a brief, script, scene outline, edit decisions or asset suggestions.
4. Import owned footage and licensed assets; optionally discover suitable stock references.
5. Use Whisper for transcription and editable caption segments when configured.
6. Use Edge TTS for optional narration and voiceover when configured.
7. Edit manually on a multi-track timeline; use HyperFrames for animated titles and motion compositions.
8. Render locally through FFmpeg; inspect progress, diagnostics and output quality.
9. Review and approve the result.
10. Export the video, captions, thumbnail, script and source/rights manifest.
11. Publish manually; no social account is connected or auto-posted by default.

## AI co-editor principles
- Provider-agnostic: support local models (for example Ollama) and optional remote providers through server/worker adapters.
- Local-first: local AI is the default direction; remote providers are opt-in and clearly disclose what text or media leaves the device.
- No secrets in frontend code or localStorage. API keys belong in the local worker's environment or secure configuration.
- The AI returns structured, versioned edit proposals (scene selections, trims, captions, title overlays, audio actions, B-roll requests and render settings).
- Every proposal is previewable, editable, undoable and user-approved before it changes the project.
- The original media is immutable. AI creates non-destructive edit instructions and derived assets.
- The user can always ignore AI and edit manually.

## Engine responsibilities
- **FFmpeg/ffprobe:** media probing, timeline render, transcoding, audio mix, subtitles, progress, cancellation and output validation.
- **Whisper:** local transcription and caption timing.
- **Edge TTS:** optional voice generation.
- **HyperFrames:** HTML/CSS/JS motion compositions, titles, lower thirds and animated explainers.
- **AI adapter:** prompt interpretation and structured edit proposals; it does not replace the timeline or render engine.

## Product experience
- Desktop-first professional editor; responsive creation, project and review surfaces.
- Dark, restrained, cinematic visual system with clear hierarchy and useful motion.
- Every control has a visible purpose and meaningful empty/loading/error/ready states.
- Keyboard navigation, reduced-motion support and accessible controls.
- Rights-aware asset sourcing and explicit human review.

## Delivery priorities
1. Purposeful product shell and navigation.
2. Durable project schema and local media references.
3. Worker bridge and FFmpeg timeline renderer.
4. AI provider adapter and structured edit-plan schema.
5. Whisper captions and Edge TTS voiceover.
6. HyperFrames composition track and templates.
7. Export queue, quality checks and delivery bundles.

## Non-goals
- No mandatory paid AI API, paid stock service or cloud render API.
- No automatic publishing or social account password collection.
- No scraping or downloading creator uploads from social platforms.
- No upload of raw footage to Vercel Functions.
- No destructive AI changes to original source media.
