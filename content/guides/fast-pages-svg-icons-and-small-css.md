title: Faster pages: SVG icons, icon fonts and small CSS compared
description: Real file sizes for Skyee's CSS, JavaScript and icon formats, and how to pick between the stylesheet, individual SVG files and the sprite to keep pages fast.

Page speed is mostly about how many bytes the browser must download and how soon it can start drawing. CSS and fonts block rendering, so they matter more than their size suggests. This article gives measured numbers for the files in the Skyee kit and explains how to choose between its icon formats.

## The numbers

These are the sizes of the files in the current release, measured as they sit on disk and after gzip compression, which is what most servers send over the network:

| File | On disk | Gzip |
|---|---|---|
| `skyee.min.css` (all components, themes, utilities) | about 149 KB | about 27 KB |
| `skyee.min.js` (overlays, tabs, toasts and helpers) | about 14 KB | about 4.5 KB |
| `skyee-icons.min.css` (all 7,000+ icons) | about 4.9 MB | about 490 KB |
| `skyee-icons-sprite.svg` (all icons in one file) | about 176 KB | smaller when compressed |
| One individual icon SVG | a few hundred bytes | |

CSS compresses well because it is repetitive, which is why the gzip column is so much smaller. Make sure your hosting actually compresses text files; most modern hosts, including Cloudflare Pages and Vercel, do this automatically.

## What those numbers mean

The base CSS is modest for what it includes. Whatever you use, it is downloaded once and then cached, so the second page a visitor opens costs almost nothing.

The all-in-one icon stylesheet is the heavy one, because it holds all 7,000+ icons as embedded data. That is the price of its convenience, and at this size you should not load it on every page; use only the icons you need (sprite or single SVG files) instead. Convenience: one link and every icon works. If you use only a handful of icons, you are downloading a lot you do not need.

## Choosing an icon format

**Stylesheet** (`skyee-icons.min.css`). Best for prototypes, documentation, dashboards and any site that uses many different icons. Simple to use and cached after the first visit.

**Individual SVG files.** Best when a page uses a few icons. Each file is tiny, and you only pay for what you use. You lose colour inheritance if you load them through an `<img>` tag, so use inline SVG when you need `currentColor`.

**Sprite** (`skyee-icons-sprite.svg`). One file, referenced with `<use>`, that keeps colour inheritance and downloads once. Good for sites with a medium number of icons that want to avoid a huge CSS file.

**Inline SVG.** Best for the two or three icons above the fold, such as the logo or a menu button. They need no extra request, so they appear with the first paint.

## Compared with icon fonts

Icon fonts, which draw icons as text characters, have two drawbacks. A font file must download before any icon appears, so there can be a moment of empty squares. And fonts are treated as text, so they can be affected by user font settings and are announced oddly by screen readers if not hidden. SVG images avoid both problems and stay sharp at any size.

## Other easy wins

- **Load JavaScript with `defer`** so it never blocks the first paint.
- **Set image sizes.** Give images `width` and `height` attributes so the page does not jump as they load.
- **Cache with long lifetimes.** Static files that change only when you deploy can be cached for a year if their names change with each version.
- **Avoid unused weights and styles** in web fonts. Each extra weight is another download.
- **Lazy-load images below the fold** with `loading="lazy"`.

## Measure, do not guess

Open your browser's developer tools, go to the Network tab and reload with the cache disabled. You will see exactly which files are large. For an overall score, run Lighthouse, which is built into Chrome's developer tools. Check the numbers on a throttled connection to see what a person on a slow phone sees.

## Summary

Skyee's CSS is about 27 KB over the wire and its script about 4.5 KB. Use the icon stylesheet for convenience, or switch to individual SVG files or the sprite when you only need a few icons. Compress text files, defer scripts, cache static assets, and measure before you optimise.