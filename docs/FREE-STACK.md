# Free stack and service limits

## Core stack — no paid API required

| Component | Choice | Cost model |
|---|---|---|
| Web UI | HTML, CSS, browser JavaScript | Free |
| API | Node.js built-ins | Free runtime/library |
| Local rendering | FFmpeg | Free and open source |
| Project briefs | Browser localStorage | Included in browser |
| Local media | Creator's own disk | Existing disk capacity |
| Version control | Git | Free locally |
| Hosting | Vercel Hobby for eligible personal use | Free within plan terms/limits |
| AI script generation | Not required in V1 | $0 API spend |
| Speech recognition | Manual transcript in V1 | $0 API spend |

## Optional clip discovery

Pexels advertises its API as free, with published default request limits. However, as of November 28, 2026, Pexels' own Help Center reports that new API-key issuance is paused. Treat Pexels search as optional: it works only if the creator already has a valid key or can obtain one later. Do not block development on it.

The local-media workflow remains usable: use original recordings, screen captures, or clips whose licenses/permissions have been checked, then place them in a project folder for local rendering.

## Optional AI later

The V1 product intentionally avoids paid LLM and transcription APIs. Later, an optional local model or locally installed speech-recognition model can be evaluated if the creator's computer can run it. Hosted AI APIs should be opt-in, not a hidden dependency.

## Vercel Hobby caveat

Vercel describes Hobby as a free plan for personal projects and its fair-use policy limits it to non-commercial use. It also imposes function and resource limits. If the app becomes part of a commercial operation, review the then-current plan terms before relying on Hobby. Vercel is for the static web app and lightweight API, not the FFmpeg render worker.

## Cost-control rules

1. Never add a paid API as a required dependency.
2. No automatic recurring service is enabled by default.
3. Keep source clips and renders on the local computer.
4. Render one job at a time on the local machine.
5. Make optional providers visibly optional and return a useful fallback state.
6. Re-check provider pricing and free-tier rules before adding integrations.

## Official references

- [Pexels API documentation](https://www.pexels.com/api/documentation/)
- [Pexels: Is the API free?](https://help.pexels.com/hc/en-us/articles/47677890260761-Is-the-Pexels-API-free-to-use)
- [Pexels: API key issuance status](https://help.pexels.com/hc/en-us/articles/900004904026-How-do-I-get-an-API-key)
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby)
- [Vercel Functions limitations](https://vercel.com/docs/functions/limitations)
