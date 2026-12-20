# ReelForge — universal studio and AI editing architecture

ReelForge is a general-purpose video editor and AI-assisted production platform. Gaming is one content category, not the product boundary. The product combines a professional timeline editor with an AI co-editor that proposes reviewable, non-destructive edit operations.

## Product navigation and responsibilities
- Home: create, resume, see project activity and readiness.
- AI co-editor: prompt-based planning, script/storyboard assistance, rough-cut proposals, caption/voiceover and B-roll suggestions.
- Studio: media bin, program monitor, multi-track timeline and inspector.
- Projects: organise and reopen work.
- Media library: local assets and rights-aware stock references.
- Exports: render jobs, progress, logs and output validation.
- Templates & styles: reusable layouts, title/caption styles and motion compositions.
- Settings: provider and worker setup, privacy, defaults.

## AI co-editor design

The AI co-editor is a first-class workspace, not a generic chat window. It should offer task-specific actions:
1. Brief and story planner: convert a prompt into audience, objective, hook, outline, scenes and target duration.
2. Script editor: draft or revise narration and dialogue, with tone and timing.
3. Rough-cut assistant: analyse a transcript and propose selects, trims, pacing and chapter structure.
4. Caption assistant: prepare editable captions, speaker labels and emphasis suggestions.
5. B-roll assistant: suggest visual search phrases and map approved assets to scenes.
6. Audio assistant: propose music beds, ducking and optional generated narration.
7. Motion assistant: create title/lower-third/animated scene specs for HyperFrames.
8. Quality assistant: explain silence, clipping, black frames, aspect-ratio and loudness checks.

### AI edit proposal contract
The model must return validated JSON rather than arbitrary executable code. A proposal contains:
- schema version and project ID/revision;
- a human-readable summary and rationale;
- operations with stable IDs and target track/clip references;
- optional source in/out points and timeline positions;
- caption segments, title/composition parameters, voiceover text and B-roll search requests;
- estimated duration and any warnings;
- an explicit approval state.

The browser previews a proposal as a diff/overlay. The user can accept all, accept individual operations, edit values or reject it. Applying a proposal creates one undoable project revision. Never let the model write files, execute shell commands or invoke FFmpeg arguments directly.

### Provider architecture
Use a provider interface behind the local worker:
- Local provider adapter (Ollama or another compatible local inference server).
- Optional remote adapters (OpenAI-compatible endpoint, Gemini or a user-selected provider).
- Model capability and context-size checks before running a task.
- Explicit per-task privacy notice; send only the data needed for that task.
- Keys stored in worker environment/secure config, never in frontend JavaScript or localStorage.
- No provider configured means manual editing remains fully usable; the UI must say AI is not connected rather than pretending to generate.

A small deterministic planner may prepare project metadata without an AI provider, but it must not be labelled AI-generated.

## Editor layout
- Left: project media bin, folders, source metadata, stock references and generated assets.
- Centre: program monitor, playback, timecode, safe-area and aspect-ratio preview.
- Bottom: multi-track timeline for video, overlays, titles, captions, voiceover, music and effects.
- Right: context-sensitive inspector for transform, trim, speed, opacity, audio, colour and animation.
- Top: selection/split/text tools, undo/redo, project format, engine status and export.

Desktop-first, responsive and built on the existing vanilla JavaScript frontend.

## Engine responsibilities

### FFmpeg and ffprobe
The local worker owns media probing, timeline-to-filtergraph compilation, proxy generation, transitions, audio mixing, subtitle burn-in/sidecar output, progress events, cancellation and post-render verification. FFmpeg must never run in a Vercel Function.

### Whisper
Use a local Whisper-compatible executable/runtime behind a worker adapter. Input is a local media path; output is normalized transcript segments with start/end times, text, language and optional word timestamps. Convert these into editable caption clips. Check model and hardware requirements before enabling.

### Edge TTS
Use a locally installed Edge TTS runtime behind a worker adapter. Inputs are text, voice, rate, pitch and output path. Return generated audio metadata and add it as a normal timeline asset. Do not expose it as ready until worker health confirms the runtime.

### HyperFrames
Use HyperFrames for HTML/CSS/JavaScript compositions: animated titles, lower thirds, explainers and motion scenes. A composition has explicit duration, dimensions, frame rate, input properties and export handoff. FFmpeg remains the final mux/render/verification layer where appropriate; avoid two independent timeline authorities.

## Local worker contract
The browser communicates with a local worker, not by uploading media to the hosted API. The worker needs:
- health/capabilities response for FFmpeg, ffprobe, Whisper, Edge TTS, HyperFrames and configured AI providers;
- versioned project open/save and stable media references (never persist browser object URLs);
- render job submission, progress, cancellation and result retrieval;
- transcription and TTS jobs with explicit output files;
- AI task endpoint returning schema-validated proposals;
- safe path validation, origin/token protection, job isolation and bounded concurrency.

Do not mark an engine ready based on frontend configuration alone. Keep the existing CLI renderer working while the worker bridge is developed.

## Interaction language
Use subtle, useful interactions: squash toggles, hold-to-confirm for destructive operations, magnetic toolbar buttons, gliding segmented pills, skeleton handoff, progress-aware buttons, origin-aware menus, expanding command search, restrained velocity tilt and favourite hearts. Respect reduced motion and keyboard equivalents.

## Delivery sequence
1. Purposeful navigation and AI co-editor surface.
2. Durable project schema and stable local media references.
3. Secure local worker bridge and FFmpeg timeline renderer.
4. Provider interface and validated AI edit-proposal contract.
5. Whisper transcription and editable captions.
6. Edge TTS narration and audio timeline integration.
7. HyperFrames composition track and template system.
8. Export queue, progress/cancel/retry and ffprobe quality checks.

## Current implementation boundary
The current UI provides navigation, AI prompt entry, task examples, provider selection preferences and engine setup indicators. The prompt can be saved as a project brief, but that is not an AI-generated edit plan. Provider calls, worker capability checks, persistent timeline projects and actual engine integrations remain to be implemented. Never show a provider or engine as connected until the local worker verifies it.
