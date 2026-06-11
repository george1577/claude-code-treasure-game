# Deploy to GitHub Pages

> **What works on GitHub Pages:** Static frontend only (guest mode game play).
> Sign in / sign up and score history require the Express backend, which GitHub
> Pages cannot run. For full-stack deployment use `/deploy_vercel` (Railway).

---

When this command is run, execute the following steps in order:

## Step 1 — Check GitHub auth
```bash
gh auth status
```
If not authenticated, tell the user to run `! gh auth login` and wait for confirmation before continuing.

## Step 2 — Identify the target repository
```bash
gh auth status --json name -q .name
git remote get-url origin 2>/dev/null || echo "no remote"
```
- If a remote exists, extract the repo name from the URL.
- If no remote exists, create one:
  ```bash
  gh repo create claude-code-treasure-game --public --source=. --remote=origin
  ```

## Step 3 — Set Vite base path
Read `vite.config.ts` and check whether a `base` field is set inside `defineConfig`.
- Extract the repository name from the remote URL (the part after the last `/`, minus `.git`).
- If `base` is missing or wrong, add/update it:
  ```ts
  base: '/REPO_NAME/',
  ```
  inside the existing `defineConfig({ ... })` block.

## Step 4 — Build
```bash
npm run build
```
If the build fails, report the error and stop.

## Step 5 — Install gh-pages if needed
```bash
npm list gh-pages --depth=0 2>/dev/null || npm install --save-dev gh-pages
```

## Step 6 — Push source branch and deploy
```bash
git add -A
git commit -m "chore: update build config for GitHub Pages" --allow-empty
git push -u origin HEAD
npx gh-pages -d build -b gh-pages
```

## Step 7 — Enable GitHub Pages on the repo (first deploy only)
```bash
gh api repos/{owner}/{repo}/pages \
  --method POST \
  -f build_type=legacy \
  -f source[branch]=gh-pages \
  -f source[path]=/ 2>/dev/null || true
```

## Step 8 — Report the live URL
```bash
gh repo view --json nameWithOwner -q .nameWithOwner
```
Print the final URL in this format:
```
✅ Deployed! Your game is live at:
https://{owner}.github.io/{repo}/

⚠️  Note: Guest mode only — sign in and score history are not available on
    GitHub Pages. Run /deploy_vercel for the full-stack version.

It may take 1–2 minutes for GitHub Pages to go live on first deploy.
```

## Cleanup — Restore local Vite config
After deployment, revert `base` in `vite.config.ts` back to what it was (or remove it) so local `npm run dev` still works without the `/REPO_NAME/` prefix.
