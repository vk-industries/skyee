# Skyee — run it, put it online, earn with AdSense

Skyee is a **static website** (React + Vite). It builds into plain files, so it needs no server and no database.
Total yearly cost can be just the domain name (about $10–15).

---
## 1. Run on your computer

You need Node.js 20.19 or newer (https://nodejs.org).

```bash
cd skyee
npm install          # once
npm run dev          # opens http://localhost:5173 with live reload
```

Other commands

| Command | What it does |
|---|---|
| `npm test` | Builds icons + CSS, then runs unit, UI, example and browser tests |
| `npm run build` | Makes the production site in the `build/` folder |
| `npm run preview` | Opens the production build locally to check it |
| `npm run icons` | Rebuilds icon files after you edit `src/icons-data.js` |
| `npm run ui` | Rebuilds the CSS library (minified files, utilities, tokens, SEO pages) |
| `npm run check-env` | Checks your `.env` values |

---
## 2. Settings (`.env`)

Open `.env` and set at least:

```
VITE_WEBSITE=https://your-domain.com      # your real address, no trailing slash
VITE_SITE_NAME=Skyee
VITE_COMPANY=V K INDUSTRIES
VITE_EMAIL=you@your-domain.com            # optional: Contact page + "send icon" button
VITE_GITHUB=https://github.com/you/skyee  # optional
VITE_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX   # after AdSense approval
VITE_ADSENSE_SLOT=1234567890                  # your ad-unit number
```

Everything starting with `VITE_` is public (it ends up in the website). Never put passwords there.
After editing `.env`, stop and restart `npm run dev` (or run `npm run build` again).
`node scripts/set-domain.mjs https://your-domain.com` sets the domain in one command.

---
## 3. Choose a domain name

Suggested names (check availability and the price at a registrar — I could not verify them from here):

| Name | Why |
|---|---|
| **skyee.dev** | Best for a developer tool; HTTPS is forced. About $12–15 / year |
| **skyee.app** | Fits the installable web app. About $14–18 / year |
| **getskyee.com** or **useskyee.com** | Easy to say, builds trust. About $10–14 / year (try if skyee.com is taken) |
| **skyee.in** | Cheapest for India (often under ₹800 / year) |

Buy from Cloudflare Registrar (sold at cost), Namecheap or Porkbun. Pick a name without hyphens or numbers, and check that no one holds a trademark on it in your country.
AdSense does **not** accept free addresses like `xxx.pages.dev`, so buy the domain before applying.

---
## 4. Put it online cheaply — Cloudflare Pages (free)

Why Cloudflare Pages: unlimited bandwidth for static files, free HTTPS and CDN, and it allows ad-supported sites.
**Do not use Vercel Hobby** for a site that shows ads — that plan is for non-commercial use. Netlify and GitHub Pages are also fine.

1. Create a GitHub repository and upload the project (the `.gitignore` already skips `node_modules`).
2. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → choose the repository.
3. Build settings: Framework **Vite**, build command `npm run build`, output directory `build`.
   Add the variable `NODE_VERSION` = `20`.
4. Add your `.env` values under **Settings → Environment variables** (same names, e.g. `VITE_WEBSITE`).
5. **Custom domains → Set up a domain** and follow the steps. HTTPS is automatic.
6. Every later `git push` to the main branch redeploys the site automatically.

Redeploy after a change: edit → `npm test` → commit → push. Done.

Yearly cost: domain ≈ $10–15, hosting $0, HTTPS $0.

---
## 5. Google AdSense (earnings go to you)

Every page has an ad area at the bottom. It stays invisible until you add your AdSense id, so the site is clean before approval.

1. Make the site live on your own domain (section 4). Add a Contact page (included) and a short Privacy Policy page text (explain cookies and ads).
2. Sign up at https://adsense.google.com and add your site. Wait for review (days to weeks).
3. After approval put your publisher id in `.env`: `VITE_ADSENSE_CLIENT=ca-pub-…`. With only this, Google shows **Auto ads**.
4. For one fixed ad box on every page: in AdSense create a **Display ad** unit, copy its number into `VITE_ADSENSE_SLOT`.
5. Run `npm run build` and deploy. The file `/ads.txt` is created for you from the id.
6. Visitors in the EU/UK need Google's consent message: AdSense → **Privacy & messaging** → create and publish it.
7. Never click your own ads or ask friends to — Google can ban the account. Income is not guaranteed; it depends on traffic.

Tip while designing: set `VITE_ADSENSE_PREVIEW=1` to see a dashed placeholder where the ad will appear. Keep it empty in production.

---
## 6. Where visitors come from (SEO)

Already included: a page title and description per route, one crawlable page per icon (`/i/…`) and per component (`/ui/c/…`), `sitemap.xml`, `robots.txt`, JSON-LD, Open Graph image, `llms.txt` for AI tools.
After going live: add the site to Google Search Console and submit `/sitemap.xml`. Share the docs on GitHub, Product Hunt, dev.to, Reddit r/webdev.

---
## 7. What each file is for (short)

| File / folder | Purpose |
|---|---|
| `src/icons-data.js` | **Only place to add icons** |
| `public/ui/skyee.css`, `skyee.js` | The CSS library and its script |
| `scripts/gen-utilities.mjs` | Generates utility classes (add one line = new utility) |
| `src/lib/ui-kit.js` | Component catalogue, templates, themes |
| `src/lib/skyee-docs.js` | Text docs pages |
| `src/pages/` | One file per page |
| `src/App.jsx` | Navigation and routes |
| `src/config.js` + `.env` | Site settings |
| `public/assets/` | Logo, video, favicons, PWA icons |
| `public/sw.js`, `manifest.webmanifest` | Offline mode and install (PWA) |
| `scripts/` | Build scripts (run automatically) |
| `tests/` | Automated tests |
| `example/` | Small example projects (HTML and React) |

Questions: the same list, with how-to steps, is inside the app at `#/guide`.

## 4b. Hostinger domain → Vercel
1. Vercel → your project → **Settings → Domains → Add** `yourdomain.com` (and `www.yourdomain.com`).
2. Vercel shows the exact DNS values. Use those, not numbers from memory.
3. Hostinger → **Domains → DNS / Nameservers → DNS records**. Delete the old `A` / `AAAA` records for `@`, then add:
   - `A` · name `@` · value = the IP Vercel shows
   - `CNAME` · name `www` · value = the target Vercel shows
4. Wait (minutes to a few hours). Vercel shows a green tick, then HTTPS is automatic.
5. Set `VITE_SITE_URL` (and `VITE_WEBSITE`) to `https://yourdomain.com`, run `npm run build`, deploy again.

**Vercel plan warning.** Vercel's free Hobby plan is meant for personal, non-commercial use, and I could not re-confirm the current wording. A site that shows ads is commercial, so use Vercel **Pro**, or the free **Cloudflare Pages** (section 4). Read Vercel's current terms before launch.

## 5b. AdSense rules about "watch one ad a day"
Google AdSense does not allow asking or forcing visitors to view or click ads. A mandatory daily ad would risk your account, so Skyee does **not** include it. Instead:
- An ad slot is on every page (bottom).
- Once a day a small dismissible note says: "Skyee is free and open source. Ads help pay for hosting." It never asks anyone to watch or click.
- For visitors who block ads, use Google's own tools in AdSense (ad-blocking recovery message, vignette ads).
- Opt-in "watch to unlock" rewarded ads are a different Google product (AdMob / Ad Manager), not AdSense.

## 5c. API key and API secret
Run `npm run keys` to make a pair: a public key `skyee_pk_…` and a secret `skyee_sk_…` (add `--write` to put them in `.env.local`).
- **Key** → `VITE_SKYEE_API_KEY`. It ships to the browser, so it is public by design.
- **Secret** → `SKYEE_API_SECRET`. Never prefix it with `VITE_`, never commit it. Only build scripts (e.g. `sign-dist.mjs` signs `icons.json`) or your own server use it.
- A static site cannot keep a secret. Do not hand the secret to users; each user makes their own pair with `npm run keys`.
- To use a server, set `VITE_SKYEE_API_BASE`; the app then sends `X-Skyee-Key`.
