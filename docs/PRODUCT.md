# Product specification — ReelForge

## Product vision

ReelForge is a personal short-form video production workspace. It removes repetitive production effort while keeping creative control, asset rights, review, and publishing with the creator.

## Target workflow

1. Enter a topic or a rough content idea.
2. Create a structured production brief.
3. Add an original script or narration recording.
4. Search approved stock providers or add local footage.
5. Select the shots that match the script.
6. Generate captions and an edit plan.
7. Render a draft on the creator's computer.
8. Review the video, script, captions, source records, and quality report.
9. Revise or approve.
10. Export the final MP4 and supporting files.
11. Manually upload from the platform's own interface.

## V1 scope

- Dark, premium, game-inspired dashboard.
- Local browser project list and JSON production briefs.
- Optional Pexels search adapter.
- Rights/source manifest format.
- Local FFmpeg straight-cut render worker.
- Manual approval and publishing policy documented from day one.

## Explicitly out of scope for V1

- Social account connections, OAuth, scheduled posting, or auto-publishing.
- Scraping or downloading clips from TikTok, Instagram, YouTube, or other creators' pages.
- Paid AI APIs, paid TTS, paid transcription, paid stock libraries, paid render APIs.
- Multi-user collaboration, billing, cloud asset storage, and complex authentication.
- A full nonlinear timeline editor.

## Experience principles

- Premium gaming-inspired visual design, not a cluttered dashboard.
- Progression language is optional decoration; the actual production state remains clear.
- One primary action per screen.
- Show source and creator information beside every third-party candidate.
- Always make it obvious whether a task is a draft, rendering, awaiting review, or approved.
- A human approval gate is mandatory before export; publishing remains external/manual.

## Initial defaults

- Default output: 1080 × 1920, 30 FPS, H.264 MP4, AAC audio.
- Default length: 45 seconds; presets at 30 and 60 seconds.
- Default style: Neon cut (high-energy but readable).
- Initial alternatives: Cinematic and Editorial.
- Narration: creator-recorded audio first; local TTS can be evaluated later.
- Captions: generated from supplied narration transcript initially; speech-to-text is a later optional local module.

## Success criteria

V1 is successful when the creator can create a brief, gather rights-cleared local media, render a vertical draft on their own machine, validate it, and export it without paying for API usage or handing publishing credentials to the app.
