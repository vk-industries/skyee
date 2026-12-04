# Skyee — example projects

Two tiny projects that **use the Skyee library** exactly like a real website would:
`<i class="sky-icon sky-icon-home"></i>`.

| Folder | What it is | How to run |
|---|---|---|
| `html/` | Plain HTML page. No install, no build. | Double-click `html/index.html` |
| `react/` | React + Vite app using an `<Icon name="home" />` component. | `cd react && npm install && npm run dev` (opens on http://localhost:5174) |

## How they connect to the library

Both load the library's **`skyee-icons.min.css`** (and `icons.json` / `skyee-icons.min.js`) from a folder called `skyee-icons/` —
a copy of the main project's `public/dist/`. The copy is refreshed every time you run `npm run icons`, `npm run dev` or `npm run build`
in the main Skyee project, so after you add icons in `src/icons-data.js` the examples show them too.

You can point the examples at another copy of the library **without changing code**:

* **html** — open `index.html?lib=http://localhost:5173/dist/` or type the address in the box on the page.
* **react** — change `VITE_SKYEE_ICONS_URL` in `react/.env`, then restart `npm run dev`.

Useful addresses:

| Where the library is | Address |
|---|---|
| Copy next to the example (default) | `./skyee-icons/` (html) · `/skyee-icons/` (react) |
| Your running Skyee project | `http://localhost:5173/dist/` |
| Your deployed site | `https://YOUR-DOMAIN/dist/` |
| Public CDN (after publishing the npm package) | `https://cdn.jsdelivr.net/npm/skyee-icons@1.0.0/dist/` |

The green/red box at the top of the HTML example tells you at once whether the connection works.
If you load from another website, that site must allow it (CORS) — the included `vercel.json` of the main project already does for `/dist`.
