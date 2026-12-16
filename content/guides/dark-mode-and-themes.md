title: Dark mode and 50 themes with a single attribute
description: Learn how Skyee themes work, how to switch between light and dark, how to remember the visitor's choice, and how to make your own theme.

Most sites that offer dark mode keep two copies of their colours and a pile of JavaScript to flip between them. Skyee takes a simpler approach: every colour on the page comes from a small set of CSS variables, and a theme is just a different set of values for those variables. Switching theme means changing one attribute.

## Apply a theme

Put `data-sky-theme` on the `<html>` element, on `<body>`, or on any container:

```html
<html data-sky-theme="midnight">
```

Everything inside that element is drawn with the theme's colours. Skyee includes 50 themes. A few are named for a mood (`navy`, `midnight`, `ocean`, `forest`, `sunset`, `rose`, `lavender`), and the rest come in light and dark pairs for each hue, for example `teal` and `teal-dark`, `indigo` and `indigo-dark`, `ruby` and `ruby-dark`. The Themes page shows them all and lets you copy the attribute.

## Two themes on one page

Because a theme works on any element, you can show a dark card inside a light page without extra CSS:

```html
<section data-sky-theme="ink-dark" class="sky-card sky-card-body">
  <h3>Always dark</h3>
  <p>This card keeps its own theme.</p>
</section>
```

This is handy for hero banners, code samples and footers that should stay dark whatever the visitor chooses.

## Switch with JavaScript

Skyee's script exposes `Skyee.setTheme(name)`. You can also change the attribute yourself, which works without the script:

```html
<select id="theme">
  <option value="navy">Navy</option>
  <option value="midnight">Midnight</option>
  <option value="ocean">Ocean</option>
</select>

<script>
  document.getElementById('theme').addEventListener('change', function (e) {
    document.documentElement.setAttribute('data-sky-theme', e.target.value);
  });
</script>
```

## Remember the choice

Store the name in `localStorage` and read it as early as possible so the page does not flash the wrong colours. Put this small script at the top of `<head>`:

```html
<script>
  try {
    var t = localStorage.getItem('theme');
    if (t) document.documentElement.setAttribute('data-sky-theme', t);
  } catch (e) {}
</script>
```

When the visitor changes theme, save it with `localStorage.setItem('theme', name)`. The `try` block matters: some browsers block storage in private windows, and the page should still work.

## Follow the device setting

Many people already told their phone or computer they prefer dark. You can respect that with a media query in JavaScript:

```js
var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.setAttribute('data-sky-theme', prefersDark ? 'midnight' : 'navy');
```

Run this only when the visitor has not already chosen a theme.

## Fine-tune with variables

A theme is a list of variables, and you can override any of them for a single element or for the whole page. The colour variables start with `--sky-`, for example `--sky-primary` for the main accent and `--sky-radius` for the corner roundness:

```css
:root {
  --sky-primary: #e11d48;
  --sky-radius: 6px;
}
```

You never need `!important`. Skyee's styles live in CSS cascade layers, which means any rule you write outside the layers wins automatically. That is the main reason overrides stay small.

## Check your contrast

Dark themes are not only inverted colours: text needs enough contrast against its background, usually a ratio of at least 4.5 to 1 for normal text. Skyee's themes are built with this in mind, but if you change `--sky-primary`, test the text colour on top of it. The Components gallery has an accent colour picker that picks black or white text automatically, which is a good way to try a colour before committing to it.

## Summary

Add `data-sky-theme` to switch the look, scope it to any element, save the name in `localStorage`, apply it before the first paint, and override variables instead of rewriting rules.
