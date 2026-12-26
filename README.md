# VAPOR_OS 99 (Eleventy Sandbox)

An experimental 100% static Vaporwave web playground built with [Eleventy](https://www.11ty.dev/) (v3).

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:8080` in your browser.

## Build for Production

```bash
npm run build
```

The static site is generated in `_site/`.

## Project Structure

```text
├── eleventy.config.js      # Eleventy configuration & filters
├── package.json
└── src/
    ├── _data/
    │   ├── site.js         # Site metadata & navigation
    │   └── projects.json   # Projects list
    ├── _includes/
    │   └── layouts/
    │       ├── base.njk    # Base HTML shell
    │       └── post.njk    # Blog post layout
    ├── assets/
    │   ├── css/style.css   # Light/dark styles
    │   └── js/theme.js     # Theme toggle
    ├── posts/              # Markdown blog posts
    ├── index.njk           # Home page
    ├── projects.njk        # Projects page
    ├── writing.njk         # Writing archive
    └── about.md            # About page
```

## Customization

- **Site info & nav**: Edit `src/_data/site.js`.
- **Projects**: Edit `src/_data/projects.json`.
- **New blog post**: Add a `.md` file in `src/posts/` with `title`, `date`, and `description` front matter.
