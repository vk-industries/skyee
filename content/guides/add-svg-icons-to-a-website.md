title: How to add SVG icons to a website with one HTML tag
description: A step-by-step guide to adding 7,000+ free SVG icons to any website using one stylesheet and one HTML tag. Size, colour and accessibility included.

Icons make a page easier to scan: a magnifier next to a search box, a bell next to notifications, an arrow on a button. The usual ways to add them are heavy (a whole icon font you only use ten glyphs of) or tedious (copy-pasting inline SVG into every page). Skyee Icons gives you a third option: link one stylesheet, then write one tag per icon.

## Step 1: link the stylesheet

Put this line in the `<head>` of your page:

```html
<link rel="stylesheet" href="{SITE}/dist/skyee-icons.min.css">
```

That file defines every icon in the library, 7,000+ of them, as a CSS class. Nothing else has to be installed, and there is no build step. If you would rather host the file yourself, download it from the Download page and change the `href`.

## Step 2: write the tag

Each icon is an `<i>` element with two classes: `sky-icon` (the base) and `sky-icon-` followed by the icon name.

```html
<i class="sky-icon sky-icon-home"></i>
<i class="sky-icon sky-icon-search"></i>
<i class="sky-icon sky-icon-heart"></i>
```

You can find names on the Icons page: type a word in the search box, click an icon and copy the ready-made snippet. Names use lowercase words joined with hyphens, for example `chevron-right` or `arrow-up-right`.

## Step 3: size and colour

Icons are drawn on a 24 pixel grid with a 2 pixel stroke, and they scale with the text around them. That means the easiest way to resize an icon is to change `font-size`:

```html
<i class="sky-icon sky-icon-bell" style="font-size: 32px"></i>
```

Colour works the same way. Icons use `currentColor`, so they take the text colour of their parent:

```html
<a href="/inbox" style="color: #1d4ed8">
  <i class="sky-icon sky-icon-mail"></i> Inbox
</a>
```

If a button is red, the icon inside is red. If you switch the page to a dark theme, the icon follows. There is nothing to configure.

## Step 4: put icons inside buttons and links

Icons sit naturally beside text. With the Skyee CSS library loaded, a button with an icon looks like this:

```html
<button class="sky-btn">
  <i class="sky-icon sky-icon-download"></i> Download
</button>
```

For a button that holds only an icon, add the `sky-square` class so it stays a square, and give it a label for screen readers:

```html
<button class="sky-btn sky-square" aria-label="Open settings">
  <i class="sky-icon sky-icon-sliders"></i>
</button>
```

## Step 5: keep it accessible

An icon next to a word is decoration: the word already says everything, so hide the icon from assistive technology with `aria-hidden="true"`. An icon on its own carries meaning, so the control around it needs a text label, as in the settings button above. The accessibility guide on this site goes into more detail.

## Using only a few icons

The all-in-one stylesheet is convenient, but it contains every icon, so it is a large file (about 475 KB uncompressed, around 42 KB when your server compresses it with gzip). If your page uses a dozen icons you can do better in two ways:

- Use the individual SVG files from the `svg` folder in the download and reference them with an `<img>` tag. Each file is only a few hundred bytes.
- Use the SVG sprite, `skyee-icons-sprite.svg`, which holds all icons in one file that the browser caches.

Both are included in the download. For prototypes and ordinary sites the stylesheet is fine, and the browser caches it after the first visit.

## Make your own icon

If the library does not have the icon you need, the Creation Studio lets you draw one on the same 24 pixel grid in your browser, so it matches the rest of the set. Read the icon maker guide for the details.

## Summary

Link `skyee-icons.min.css`, write `<i class="sky-icon sky-icon-NAME"></i>`, control the size with `font-size` and the colour with `color`, and label icon-only buttons. That is all there is to it, and every icon is free and open source under the MIT licence.