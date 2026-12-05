# DeepTrics Project Structure

## Overview

Static website for **DeepTrics, a software development company** (products & services), with a free student internship program. No build step—served as-is from root.

## Clean URLs (folder-based)

Every page except the homepage lives in its own folder as `index.html`, so it
serves at a trailing-slash URL with no `.html`:

| File | URL |
|------|-----|
| `index.html` | `/` |
| `products/index.html` | `/products/` |
| `services/index.html` | `/services/` |
| `contact/index.html` | `/contact/` |
| …and so on | |

**Because pages live in subfolders, all asset and cross-page links must be
ROOT-ABSOLUTE** (start with `/`): `/assets/css/style.css`, `/services/`,
`/contact/?type=quote`. Relative paths (`assets/...`, `services.html`) will break.

## Folder Structure

```
Deeptrics/
├── index.html                    # Homepage → "/"
├── products/index.html           # → /products/  (products showcase)
├── services/index.html           # → /services/  (6 services)
├── about/index.html              # → /about/
├── internships/index.html        # → /internships/  (overview + roles + embedded apply form)
├── careers/index.html            # → /careers/
├── college-partnership/index.html# → /college-partnership/
├── contact/index.html            # → /contact/  (context-aware via ?topic=, Google Sheets)
├── privacy/index.html            # → /privacy/  (privacy policy)
├── terms/index.html              # → /terms/    (terms of use)
├── web-development/index.html     # redirect → /services/ (retired detail page)
├── AI-solutions/index.html        # redirect → /services/ (retired detail page)
├── Mobile-app/index.html          # redirect → /services/ (retired detail page)
│
├── assets/
│   ├── css/
│   │   └── style.css       # The only stylesheet (design tokens at the top)
│   ├── js/
│   │   ├── main.js         # Global (nav, contact form, apply form, footer year, honeypot)
│   │   └── modules/
│   │       └── apply-form-payload.js  # Apply form → Google Sheets payload
│   └── images/
│       ├── logo/           # deeptrics-logo-light/dark (+ -sm.webp for header/footer), favicons
│       ├── products/       # product screenshots: <slug>-d.webp (1280x800), <slug>-m.webp (phone)
│       └── world-map.svg   # hero map (Natural Earth, public domain)
│
├── docs/
│   └── GOOGLE_SHEETS_SETUP.md
│
├── __tests__/
│   ├── apply-form-payload.test.js
│   └── apply-form-handler.test.js
│
├── robots.txt              # SEO: allows crawling, points to sitemap
├── sitemap.xml             # SEO: lists all pages
├── favicon.ico
├── CNAME                   # www.deeptrics.com
├── package.json
├── jest.config.js
├── readme.md
└── STRUCTURE.md (this file)
```

## Navigation

All pages share one header/footer (no build step, so the markup is repeated in
each page). Primary nav: `Home · Products · Services · Careers` plus a
"Contact us" button. The current page's nav link carries `aria-current="page"`
in the HTML. Below 980px the nav collapses into a menu button (Escape closes it).

About, For Colleges, Internships, Privacy and Terms use the same header,
footer and page hero band. The footer Company column lists About first; the
footer bottom links to `/privacy/` and `/terms/`.

The old service detail pages (`/web-development/`, `/AI-solutions/`,
`/Mobile-app/`) are now small redirect pages to `/services/` (canonical link,
meta refresh, `noindex`) and are not in the sitemap.

## Footer legal entity

The footer shows "DeepTrics Software Solutions Pvt. Ltd." to visitors in India
and "DeepTrics LLC" to everyone else. Both names live in `SITE_CONFIG` at the
top of `main.js`. GitHub Pages has no edge layer or geo header, so the HTML
ships "DeepTrics LLC" and `main.js` switches it when the browser time zone is
`Asia/Kolkata` / `Asia/Calcutta`. Client-side, so CDN caching is safe.

## Key Paths

| Path | Purpose |
|------|---------|
| `/assets/css/style.css` | The only stylesheet (all pages, tokens at the top) |
| `/assets/js/main.js` | Nav toggle (accessible), contact form, apply form, footer year, honeypot, contact `?type=` context |
| `/assets/js/modules/apply-form-payload.js` | Builds payload for the Apply form → Google Sheets |
| `internships/index.html` | Single internships page; the application form is embedded here (`/internships/#apply`) |

## Forms (Google Apps Script + Sheets)

- **Contact** (`#myForm` on `/contact/`) → `CONTACT_FORM_SCRIPT_URL` in `main.js`.
  A `?topic=` query (general/quote/project/updates/partnership/internship) pre-selects
  the "What is this about?" subject; the older `?type=` still works. Fields are
  validated inline with accessible error messages.
- **Apply** (`#globalApplicationForm` on `/internships/`) → Apps Script URL in `main.js`,
  payload built by `apply-form-payload.js` (loaded **before** `main.js`).
- Both use `mode: 'no-cors'`, which returns an opaque response — the success
  callback runs even if the script rejects the data. Treat the success message
  as "sent", not "confirmed stored".
- Both forms include a hidden **honeypot** input (`name="website"`). If filled,
  the submit is treated as spam and dropped.

## Products

`/products/` shows four panels, each with `id` = product slug (`eticketsgo`,
`saaradhigo`, `bhojango`, `nivasgo`), which the Home tiles and footer link to.
Status pills: `.pill--live`, `.pill--soon`, `.pill--dev`. Product logos are
inline SVG + Google Fonts (Bricolage Grotesque, Cinzel, Familjen Grotesk,
Instrument Sans), loaded only on Home and Products.

## Naming Conventions

- **HTML**: Lowercase with hyphens (note: `AI-solutions.html` / `Mobile-app.html` keep their original capitalization for link stability)
- **CSS**: Lowercase with hyphens
- **JS**: camelCase for functions, kebab-case for files

## Adding New Pages

1. Create a folder + file: `new-page/index.html` (serves at `/new-page/`)
2. Copy the `<head>` SEO block (canonical + OG/Twitter) from an existing page and set URLs to `https://www.deeptrics.com/new-page/`
3. Include the same header (with `<a class="skip-link">`, accessible `<button class="burger">`) and footer (with `<span class="footer-year">`)
4. Wrap page content in `<main id="main">…</main>`
5. Link **root-absolute** assets: `/assets/css/style.css` and `/assets/js/main.js`
6. Use **root-absolute, trailing-slash** internal links: `/services/`, `/contact/?type=quote`
7. Add the page to `sitemap.xml`

> ⚠️ Always use root-absolute paths (`/assets/...`, `/page/`). Relative paths break because pages live in subfolders.

## Adding New JS Modules

1. Put in `assets/js/modules/`
2. Export for Node (Jest): `if (typeof module !== 'undefined' && module.exports) { module.exports = { buildX }; }`
3. Attach to window for browser: `if (typeof window !== 'undefined') { window.buildX = buildX; }`
4. Load script before `main.js` in HTML that needs it
