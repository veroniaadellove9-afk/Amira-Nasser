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

## Gallery images
The gallery uses the full-width (1400px) LOVLY sheets, one file per visual, in `assets/img/lovly/`.
To replace one, keep the file name and update `w`/`h` in `js/data.js`.

## Case studies
LOVLY Leaf, Vet Hills and Wipo each have a full case-study section in `index.html`.
Vet Hills and Wipo galleries are driven by `window.CASE_STUDIES` in `js/data.js`; their cards in "More Projects" come from `window.EXTRA_PROJECTS`.

## Project index
The Projects section is a stacked list: each project is a row, and clicking its header opens the case study directly underneath it (several can be open at once). Rows come from `window.PROJECT_INDEX` in `js/data.js` (each has `categories`, used by the filter chips). To add a project: add an object to `PROJECT_INDEX` and a matching case-study `<section id="..." data-project hidden>` in `index.html`.
