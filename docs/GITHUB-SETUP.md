# Create the remote GitHub repository

The working starter is prepared as a local Git repository. The connected GitHub actions available in this workspace can read and write files in existing repositories, but do not expose a create-repository action. Create an empty remote repository once, then push this folder.

Recommended repository name: `reelforge`.

For a project that is still under active development, **Private** is a sensible default. Choose the visibility you prefer; it does not affect the application code.

## Option A — GitHub website

1. Sign in to GitHub.
2. Create a new repository named `reelforge` under `faithinator-dev`.
3. Choose Private or Public.
4. Do not add a README, license, or `.gitignore` because this starter already contains them.
5. From the extracted project folder, run:

```bash
git add .
git commit -m "chore: scaffold ReelForge video studio"
git remote add origin https://github.com/faithinator-dev/reelforge.git
git push -u origin main
```

If Git says a remote named `origin` already exists, inspect it with `git remote -v` before changing it.

## Option B — GitHub CLI

After authenticating GitHub CLI and making the first commit:

```bash
gh repo create reelforge --private --source . --remote origin --push
```

Use `--public` instead only if you intentionally want the source code public.

## After the remote exists

Share the repository URL in the conversation. The repository can then be inspected and updated through the connected GitHub tools. Do not paste a personal access token, password, or other secret into chat.
