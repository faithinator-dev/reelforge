# Security notes

- Never place provider keys in frontend files, browser storage, or Git history.
- Use Vercel environment variables for server-side optional provider credentials.
- CORS is not authentication; it does not stop direct HTTP clients from calling a public endpoint.
- Before broad public use, add durable rate limiting, usage monitoring, and abuse controls to the API.
- The worker only accepts local paths inside the job directory and limits clip count/output dimensions.
- Do not let AI output shell commands. Convert validated structured data into a fixed set of FFmpeg arguments.
- Do not accept raw video files in Vercel Functions.
- Do not store social-media passwords, session cookies, or publishing tokens. Manual publishing is a product constraint.
- Back up local project folders and rights manifests. Browser localStorage is not a backup.
