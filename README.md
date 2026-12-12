# Amira Nasser — Portfolio

Plain HTML/CSS/JS. No build step, no dependencies. Open `index.html`, or upload the whole folder to any static host (Netlify, Vercel, GitHub Pages, shared hosting).

## Structure
- `index.html` — all sections
- `css/styles.css` — tokens at the top (navy palette + LOVLY green/cream used only in the case study)
- `js/main.js` — nav, reveals, parallax, gallery + lightbox, avatar guide
- `js/data.js` — LOVLY gallery items and the list of extra projects
- `assets/` — images (WebP for photo/avatar), self-hosted fonts

## Add a new project
1. Put the cover in `assets/img/projects/<slug>/cover.webp`.
2. Add an object to `window.EXTRA_PROJECTS` in `js/data.js` (the shape is documented there).
It appears in "More Projects" automatically; nothing renders while the list is empty.

## Avatar poses / messages
Each `<section>` carries `data-pose` (`laptop`, `tablet`, `stickers`, `swatches`) and `data-msg`.
Link reactions (Behance / LinkedIn / contact) are in the `REACT` object in `js/main.js`.

## Higher-quality gallery
The shampoo / oils / rose water / mockups sheets were received at ~518-577px wide.
To upgrade, slice the full-size sheets at the same boundaries and replace the files in `assets/img/lovly/` (keep file names, update `w`/`h` in `js/data.js`).
