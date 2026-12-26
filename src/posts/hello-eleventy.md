---
title: Hello, Eleventy!
date: 2026-12-26
description: First log entry on this Eleventy-powered static sandbox.
---

Welcome to this experimental static site sandbox, built with [Eleventy](https://www.11ty.dev/).

## Why this setup?

The goal is to keep things simple, fast, and zero-backend:

- **Zero client-side framework overhead** — plain semantic HTML, vanilla CSS, and browser-native Canvas & Web Audio APIs.
- **Markdown-first content** — add a `.md` file in `src/posts/` and it automatically appears in the notes archive.
- **Fast static builds** — `npm run build` outputs plain HTML and assets to `_site/`, ready for any static host.

```bash
npm run dev
```

Edit `src/_data/site.js`, `src/_data/projects.json`, and `src/about.md` to customize the sandbox.
