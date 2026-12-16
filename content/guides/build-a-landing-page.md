title: Build a responsive landing page with Skyee, without writing CSS
description: Build a complete landing page with navigation, hero, feature grid, pricing and footer using only Skyee classes. Includes full HTML you can copy.

A landing page has a familiar shape: a navigation bar, a hero with a headline and two buttons, a grid of features, a pricing section and a footer. Each of these is a ready-made Skyee component, so you can assemble the whole page from HTML alone. This guide walks through it section by section.

## The page shell

Start with an HTML file that loads the two stylesheets and the script, and puts the `sky` class on the body:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>My product</title>
  <link rel="stylesheet" href="{SITE}/ui/skyee.min.css">
  <link rel="stylesheet" href="{SITE}/dist/skyee-icons.min.css">
</head>
<body class="sky">
  <!-- sections go here -->
  <script src="{SITE}/ui/skyee.min.js" defer></script>
</body>
</html>
```

The viewport line matters: without it, phones show a zoomed-out desktop page and none of the responsive rules apply.

## Navigation

The navbar component puts a brand on the left, links in the middle and buttons on the right. On narrow screens the links collapse behind a menu button.

```html
<header class="sky-nav">
  <div class="sky-container sky-nav-in">
    <a class="sky-brand" href="#"><i class="sky-icon sky-icon-skyee"></i> Brand</a>
    <ul class="sky-nav-links sky-collapse">
      <li><a href="#features" aria-current="page">Features</a></li>
      <li><a href="#pricing">Pricing</a></li>
    </ul>
    <div class="sky-nav-end">
      <a class="sky-btn sky-sm" href="#signup">Sign up</a>
    </div>
  </div>
</header>
```

`sky-container` keeps the content to a readable width and centres it. You will use it in every section.

## The hero

```html
<section class="sky-hero" style="padding-block: 56px">
  <div class="sky-container">
    <h1>Build beautiful sites <span class="sky-gradient-text">without writing CSS</span></h1>
    <p class="sky-lead">Themes, components and icons in one lightweight kit.</p>
    <div class="sky-row sky-center">
      <a class="sky-btn sky-lg" href="#signup">Get started</a>
      <a class="sky-btn sky-lg sky-outline" href="#features">See features</a>
    </div>
  </div>
</section>
```

`sky-row` lays its children out in a row that wraps on small screens, and `sky-center` centres them. `sky-lead` makes the first paragraph a little larger.

## A feature grid that fits any screen

For cards that should flow into as many columns as fit, use the auto grid. It needs no breakpoints:

```html
<section id="features" class="sky-container">
  <div class="sky-auto-grid" style="--sky-min: 240px">
    <div class="sky-card sky-card-body">
      <i class="sky-icon sky-icon-zap" style="font-size: 28px"></i>
      <h3>Fast</h3>
      <p>Small files and no build step.</p>
    </div>
    <div class="sky-card sky-card-body">
      <i class="sky-icon sky-icon-shield" style="font-size: 28px"></i>
      <h3>Accessible</h3>
      <p>Focus rings and labels by default.</p>
    </div>
    <div class="sky-card sky-card-body">
      <i class="sky-icon sky-icon-palette" style="font-size: 28px"></i>
      <h3>Themeable</h3>
      <p>Fifty themes, light and dark.</p>
    </div>
  </div>
</section>
```

`--sky-min` sets the smallest a card may become. With 240 pixels you get three columns on a laptop, two on a tablet and one on a phone, automatically.

## Pricing

The pricing component supports a highlighted plan:

```html
<div class="sky-auto-grid" style="--sky-min: 230px; align-items: center">
  <div class="sky-card sky-price">
    <h3>Free</h3>
    <div class="sky-price-amt">0</div>
    <ul><li><i class="sky-icon sky-icon-check"></i> All components</li></ul>
    <button class="sky-btn sky-outline sky-block">Start free</button>
  </div>
  <div class="sky-card sky-price sky-featured">
    <span class="sky-badge sky-solid">Popular</span>
    <h3>Pro</h3>
    <div class="sky-price-amt">10</div>
    <button class="sky-btn sky-block">Choose Pro</button>
  </div>
</div>
```

## Responsive tweaks

Sometimes you want a different layout at different widths. Skyee's responsive classes are mobile-first: a class with a prefix applies from that width upwards. The breakpoints are `sm` from 640 pixels, `md` from 960 and `lg` from 1200:

```html
<div class="sky-flex sky-flex-col sky-md-flex-row sky-gap-4">...</div>
```

Here the items stack in a column on phones and sit in a row from tablet width.

## Test it

Open the page in your browser, resize the window, and check that nothing scrolls sideways. Press Tab to move through the links and confirm each one shows a visible focus ring. The Components gallery on this site has a device switch and a full-page export, so you can pick sections there, preview them as a phone, tablet and desktop, and download the combined HTML as a starting point.

## Summary

A shell with the stylesheets, `sky-container` for width, `sky-row` and `sky-auto-grid` for layout, and a handful of components. Everything above is HTML only.
