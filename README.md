<div align="center">

# Soumya — Portfolio

**ML Engineer @ Qualcomm** — designing and shipping intelligent systems, one deploy at a time.

[![Live Site](https://img.shields.io/badge/live-imsoumya.netlify.app-3fb950?style=for-the-badge&logo=netlify&logoColor=white)](https://imsoumya.netlify.app)

[![React](https://img.shields.io/badge/React_18-0a1220?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite_6-0a1220?style=flat-square&logo=vite&logoColor=FFD62E)](https://vitejs.dev)
[![Three.js](https://img.shields.io/badge/Three.js-0a1220?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-0a1220?style=flat-square&logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Netlify Functions](https://img.shields.io/badge/Netlify_Functions-0a1220?style=flat-square&logo=netlify&logoColor=00C7B7)](https://docs.netlify.com/functions/overview/)

</div>

## Features

- **A zsh session, not a template** — every page is a terminal: a tmux-style
  status bar, section headers that type themselves out as shell commands,
  and content that builds up underneath. Light and dark themes.
- **Passport data page** — the hero ID card is a printed passport page
  (125 × 88 mm proportions) with a guilloche background, a machine-readable
  zone and a "ghost image" of the portrait rendered as flowing micro-text.
- **3D point-cloud profile** — a side-profile portrait turned into ~49k
  points from a depth map (Depth Anything V2), floating behind the page.
- **Live open-source contributions** — merged and open PRs to other people's
  repos, weighted by repo stars and diff size, plus commits that maintainers
  landed from closed PRs. Refreshed from GitHub automatically.
- **Live practice counts** — LeetCode and GeeksforGeeks solved totals, with a
  difficulty breakdown, refreshed automatically.
- **"Beyond Code"** — `/treks` (a commit-graph timeline plus a wishlist),
  `/clicking` (Instagram embeds), `/reading` (books as files) and
  `/watching` (filmstrip reels by type).

## Getting started

```bash
npm install
npm run dev          # http://localhost:5173
```

Plain `vite` doesn't run Netlify Functions, so the live numbers fall back to
the values in `profile.json` and the bundled PR snapshot. To run the
functions too:

```bash
npm run build && npx netlify serve
```

## Editing content

All content lives in one file, and the site is rebuilt from it on every push:

```
src/data/profile.json
```

Edit it, commit, push — Netlify redeploys in about a minute. Trek photos and
watching posters can be dropped into `src/assets/images/treks/` or
`src/assets/images/watching/` and referenced by filename (no extension), or
given as a full URL.

These update themselves and need no edits:

| Data | Source | Function |
|---|---|---|
| Open-source PRs and landed commits | GitHub API | `netlify/functions/oss.mjs` |
| LeetCode solved | LeetCode GraphQL | `netlify/functions/leetcode.mjs` |
| GeeksforGeeks solved | GfG profile API | `netlify/functions/gfg.mjs` |

Each refreshes from its source at most every 12 hours and caches the result
in Netlify Blobs. If a source is down it serves the last good value; for
PRs, failing that, `src/data/oss-snapshot.json`; for the counts, the value
in `profile.json`.

## Project structure

```
src/
  pages/        TerminalPage (home), TreksPage, ClickingPage, ReadingPage,
                WatchingPage
  components/
    zsh/        Shared theme: status bar, typed sections, page shell, CSS
    Face3D, GhostFace, OpenSource, TerminalScatter, InstagramEmbed, ...
  data/         profile.json (all content), oss-snapshot.json (PR fallback)
  assets/       Images
netlify/
  functions/    oss, leetcode, gfg (+ lib/ fetchers)
```

The previous paper/notebook design is kept on the `classic-theme` branch and
the `v1-classic-theme` tag.

## Deployment

Netlify, at **[imsoumya.netlify.app](https://imsoumya.netlify.app)**:

- **Build**: `npm run build` → `dist`; functions in `netlify/functions`
- **Env var (recommended)**: `GITHUB_TOKEN` — any fine-grained token with no
  extra permissions. It lifts GitHub's anonymous rate limit for the PR sync.
- `netlify.toml` and `public/_redirects` handle the SPA fallback so deep
  links like `/treks` don't 404.

<div align="center">

[![LinkedIn](https://img.shields.io/badge/LinkedIn-imsoumya18-0a1220?style=flat-square&logo=linkedin&logoColor=0A66C2)](https://linkedin.com/in/imsoumya18)
[![GitHub](https://img.shields.io/badge/GitHub-imsoumya18-0a1220?style=flat-square&logo=github&logoColor=white)](https://github.com/imsoumya18)

</div>
