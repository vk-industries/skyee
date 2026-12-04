# Skyee — React + Vite

Free open-source SVG icon library + Creation Studio + installable offline app by **V K INDUSTRIES**.
Own-designed icons, used with one tag: `<i class="sky-icon sky-icon-home"></i>`. No backend, no database, no external icon packages.

## Run it

```bash
npm install        # once
npm run dev        # http://localhost:5173
npm run build      # production files → build/   (upload this folder to any static host)
npm run preview    # test the production build
npm test           # unit + example + browser tests
```

Needs Node 20.19+. Step-by-step run, domain, Cloudflare Pages and AdSense guide: **DEPLOY-GUIDE.md**.

## Settings — the `.env` file

All names, links and addresses live in **`.env`** (copy of `.env.example`, every variable explained inside).

| Variable | | Meaning |
|---|---|---|
| `VITE_SITE_NAME` | **required** | Brand name |
| `VITE_COMPANY` | **required** | Owner / company name |
| `VITE_WEBSITE` | **required** | Public address, no trailing `/` (SEO, sitemap, link previews) |
| `VITE_NPM_PACKAGE` | **required** | Package name in install/CDN snippets |
| `VITE_TAGLINE`, `VITE_EMAIL`, `VITE_GITHUB`, `VITE_PLATFORMS`, `VITE_CDN_BASE` | optional | Empty = the related button is hidden |

* `npm run check-env` validates the file; it also runs before every `dev` / `build`.
* Restart `npm run dev` after editing. On Vercel add the same names in *Project → Settings → Environment Variables*.
* `node scripts/set-domain.mjs https://your-domain.com` writes `VITE_WEBSITE` and rebuilds sitemap/SEO pages.
* ⚠ `VITE_` values are **public** (they end up in the website files). Never put API keys or passwords here — this app is static and needs none.

## ➕ Adding icons — ONE place only: `src/icons-data.js`

One line per icon: `'name|category|search tags|<svg inner markup>'`. Save → `npm run dev` / `npm run build` regenerates everything
(CSS, sprite, JSON, per-icon SEO pages, the app, the example projects). **Never edit `public/dist`, `public/i` or `example/*/skyee-icons`** — they are generated.

```bash
node scripts/add-icon.mjs submissions/rocket-launch.svg --category life --tags "launch startup"   # writes the line for you
node scripts/add-icon.mjs submissions/*.svg                                                       # many at once
```

The build checks the list and stops with a clear message for duplicate names, missing tags, disallowed SVG tags, etc.
Icons drawn in the Studio ("Send to Skyee team") already contain name/category/tags, so `add-icon` needs no options.

## Folder map

```
.env / .env.example      settings (see above)
index.html               page shell, SEO tags (values from .env), loads /dist/skyee-icons.js then src/main.jsx
src/
  icons-data.js          ★ the only list of icons
  config.js              reads .env → CFG
  main.jsx · App.jsx     start-up, sidebar/topbar/bottom nav, search palette, ad slot, routes (NAV + ROUTES)
  pages/                 Home · Icons · Studio · SkyeeDocs (docs site) · UI (components, templates, themes, playground)
                         Extra (Download, Project guide) · Community · Pages (About, Contact) · Docs (icon docs)
  lib/                   skyee-docs.js (text docs) · ui-kit.js (components, templates, themes) · router, settings, toast,
                         modal, files/zip, custom icons, studio-check (quality gate)
  components/            Icon, CodeBlock, Ad (AdSense slot), BrandVideo, CommunityBand, Tabs, States, Bits
  styles/                app.css · studio.css · ui.css · docs-site.css
public/                  copied as-is: sw.js, _headers, manifest, assets/ (logo, favicons, community video)
  ui/skyee.css, skyee.js the CSS library + its script (source). skyee.min.* , tokens.json are generated
  dist/ + i/ + ui/c/     generated icon files and SEO pages
scripts/                 build-icons · build-ui · gen-utilities · add-icon · set-domain · check-env · env
example/                 html/ and react/ projects that use the library (see example/README.md)
tests/                   unit · example · ui · docs · e2e (Playwright)
```

Use an icon in React: `import Icon from './components/Icon.jsx'; <Icon name="home" />` (renders `<i className="sky-icon sky-icon-home">`).

## Studio layout

Everything is reachable without scrolling the page: tool rail on the left (draw tools, undo/redo, delete), options + align/layout bars above the canvas,
Save / Send / status at the top, and tabs on the right — **Icon** (live checklist + one-click fixes) · **Shape** (numbers, fill, opacity) · **Layers** · **Style** · **Code** · **Help**.
Icons that break the style rules or copy a built-in icon cannot be saved or sent.

## Deploy
See **DEPLOY-GUIDE.md** — Cloudflare Pages (free), domain suggestions and Google AdSense steps. Avoid Vercel Hobby for an ad-supported site (non-commercial plan).

## Honest note on API keys

A static site cannot keep a secret: anything shipped to the browser can be read. That is why the icon library is public by design and needs no key.

## Skyee — the CSS library (inside this app: docs at `#/docs`, components and playground at `#/ui`)

A free, open-source CSS library: 110 components, 8 page templates, 50 colour themes, JS helpers and a theme builder.
- Source: `public/ui/skyee.css` and `public/ui/skyee.js` (edit these). Catalogue shown in the app: `src/lib/ui-kit.js` (one `c(...)` line per component).
- `npm run dev` / `npm run build` also run `scripts/build-ui.mjs`, which writes the minified files, `tokens.json` (Figma), `llms.txt`, SEO pages in `public/ui/c/` and `ads.txt`.
- Google AdSense: set `VITE_ADSENSE_CLIENT` (and optionally `VITE_ADSENSE_SLOT`) in `.env`. Empty = no ads.
- Tests: `npm run test:ui`.
