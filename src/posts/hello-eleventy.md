---
title: Hello, Eleventy!
date: 2026-12-26
description: First post on the new Eleventy-powered personal homepage.
---

Welcome to the first draft of this personal homepage, built with [Eleventy](https://www.11ty.dev/).

## Why this setup?

The goal is to keep things simple, fast, and easy to maintain:

- **Zero client-side framework overhead** — just semantic HTML, clean CSS, and a tiny script for the light/dark theme toggle.
- **Markdown-first writing** — add a new `.md` file in `src/posts/` and it automatically appears on the home page and writing archive.
- **Fast static builds** — `npm run build` outputs plain HTML and assets to `_site/`, ready for GitHub Pages, Netlify, or Cloudflare Pages.

```bash
npm run dev
```

Edit `src/_data/site.js`, `src/_data/projects.json`, and `src/about.md` to make it your own.
