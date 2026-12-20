# ReelForge universal studio and engine integration plan

ReelForge is a general-purpose video editor and creation studio. Gaming is one content category, not the product boundary. It should support short-form and long-form video, tutorials, podcasts, interviews, ads, product demos, documentaries, travel, sports, music videos, explainers and user-defined projects.

## Studio layout
- Left: project media bin, folders, source metadata, stock references and generated assets.
- Centre: program monitor, playback, timecode, safe-area and aspect-ratio preview.
- Bottom: multi-track timeline for video, overlays, titles, captions, voiceover, music and effects.
- Right: context-sensitive inspector for transform, trim, speed, opacity, audio, colour and animation.
- Top: selection/split/text tools, undo/redo, project format, engine status and export.

The interface is desktop-first and responsive. It progressively enhances the existing vanilla JavaScript editor without introducing React or TypeScript.

## Engine responsibilities

### FFmpeg — render and media processing
The local worker owns media probing, timeline-to-filtergraph compilation, proxy generation, transitions, audio mixing, subtitle burn-in/sidecar output, progress events, cancellation and post-render verification. FFmpeg must never run in a Vercel Function.

### Whisper — transcription
Use a local Whisper-compatible executable/runtime behind a worker adapter. Input is a local media path; output is normalized transcript segments with start/end times, text, language and optional word timestamps. The editor converts these into editable caption clips. Model installation and hardware requirements must be checked before enabling the feature.

### Edge TTS — voice generation
Use the locally installed Edge TTS command/runtime behind a worker adapter. Inputs are text, voice, rate, pitch and output path. Return generated audio metadata and add the audio as a normal timeline asset. Generated speech stays optional and is not available until the worker health check confirms it.

### HyperFrames — motion compositions
Use HyperFrames for HTML/CSS/JavaScript compositions such as animated titles, lower thirds, explainers and motion scenes. A composition needs explicit duration, dimensions, frame rate, input properties and an export handoff. FFmpeg remains the final mux/render/verification layer where appropriate; avoid two independent timeline/render authorities.

## Worker contract
The browser communicates with a local worker, not by sending media to the hosted API. The worker needs:
- health/capabilities response for FFmpeg, ffprobe, Whisper runtime, Edge TTS runtime and HyperFrames runtime;
- project open/save using a versioned JSON project schema;
- local media registration and stable file references (never persist browser object URLs);
- render job submission, progress, cancellation and result retrieval;
- transcription and TTS jobs with explicit output files;
- safe path validation, job isolation and bounded concurrency.

Do not mark an engine ready based on frontend configuration alone. Readiness must come from the local worker. Keep the current CLI renderer working while the worker HTTP/IPC bridge is developed.

## Interaction language
Use useful micro-interactions: squash toggles, hold-to-confirm for destructive operations, magnetic toolbar buttons, gliding segmented pills, skeleton-to-content handoff, progress-aware buttons, origin-aware context menus, expanding command search, restrained velocity tilt on asset cards and favourite hearts. Respect reduced-motion settings and provide keyboard equivalents.

## Delivery sequence
1. Universal workstation UI and content-category-neutral project model.
2. Persistent versioned project schema and stable local media references.
3. Local worker health/command bridge and FFmpeg timeline renderer.
4. Whisper transcription and editable caption track.
5. Edge TTS narration generation and audio timeline integration.
6. HyperFrames composition track and template system.
7. Export queue, progress/cancel/retry and ffprobe quality checks.

## Current implementation boundary
The first workstation pass adds a more compact Resolve-inspired layout, engine setup labels, command search, drag/drop import affordance and small interaction enhancements. Engine labels are setup states, not claims that external runtimes are installed or connected. The full worker bridge and engine adapters remain follow-on implementation work.
