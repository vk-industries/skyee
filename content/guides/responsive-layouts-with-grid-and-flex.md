title: Responsive layouts with Skyee's grid, auto-grid and flex helpers
description: How to lay out a page that works on phones, tablets and desktops using Skyee's container, auto-grid, 12-column grid, flex helpers and mobile-first breakpoints.

A responsive layout adapts to the width of the screen. Writing media queries by hand for every section is slow and easy to get wrong, so Skyee gives you a small set of layout tools that cover almost everything: containers, an auto-fitting grid, a column grid, stacks and rows, and flex helpers with breakpoint prefixes. This guide explains when to reach for each.

## Mobile first

Skyee's responsive classes are mobile-first. A class without a prefix applies at every width. A prefixed class applies from its breakpoint upwards:

| Prefix | Applies from |
|---|---|
| `sm` | 640 px |
| `md` | 960 px |
| `lg` | 1200 px |

So `sky-md-flex-row` means "use a row from 960 pixels", and below that the element keeps whatever layout it had. Designing small screens first is a good habit, because the phone layout is usually the simplest.

## Container

Wrap page content in `sky-container`. It centres the content and limits its width so lines of text do not stretch across a wide monitor:

```html
<main class="sky-container">...</main>
```

## Stack and row

Two helpers cover most small layouts. `sky-stack` places children in a vertical column with even spacing. `sky-row` places them in a horizontal line that wraps when it runs out of room:

```html
<div class="sky-stack">
  <h2>Title</h2>
  <p>Paragraph</p>
  <div class="sky-row">
    <button class="sky-btn">Save</button>
    <button class="sky-btn sky-outline">Cancel</button>
  </div>
</div>
```

You can add `sky-between` to push the first and last item of a row to opposite ends, and `sky-center` to centre it.

## Auto grid: columns without breakpoints

The auto grid is the easiest way to lay out cards, product tiles or galleries. You say how narrow an item may be, and the browser fits as many columns as it can:

```html
<div class="sky-auto-grid" style="--sky-min: 220px">
  <div class="sky-card sky-card-body">One</div>
  <div class="sky-card sky-card-body">Two</div>
  <div class="sky-card sky-card-body">Three</div>
  <div class="sky-card sky-card-body">Four</div>
</div>
```

At 1000 pixels wide you might see four columns; at 400 pixels, one. No media queries are needed. Use this whenever the items are equal in importance.

## The column grid

When you need exact proportions, such as a wide article beside a narrow sidebar, use the 12-column grid. `sky-grid` creates twelve columns, and the width classes `sky-md-8`, `sky-md-4` and so on say how many columns an item takes from 960 pixels upwards. Below that width every item is full width, so the page is one column on phones and splits two to one on tablets and larger screens:

```html
<div class="sky-grid sky-gap-4">
  <article class="sky-md-8">Main content</article>
  <aside class="sky-md-4">Sidebar</aside>
</div>
```

The same idea works from 640 pixels with the `sm` versions, for example `sky-sm-6` for two equal halves. For equal columns without choosing widths, the utilities `sky-grid-cols-2`, `sky-grid-cols-3` and so on are also available. The Layout section of the documentation lists every class.

## Flex helpers

For one-dimensional alignment, such as a toolbar, flex helpers are enough:

```html
<div class="sky-flex sky-items-center sky-justify-between sky-gap-3">
  <strong>Inbox</strong>
  <button class="sky-btn sky-sm">Compose</button>
</div>
```

Combine them with breakpoint prefixes to change direction: `sky-flex-col sky-md-flex-row` stacks on phones and lines up from 960 pixels.

## Spacing

Use the spacing utilities rather than inventing margins: for example `sky-mt-4` adds top margin, `sky-p-4` adds padding on all sides, and `sky-gap-4` sets the space between flex or grid children. Consistent steps make a page look tidy, because every gap comes from the same scale.

## Sidebar layout

Documentation sites and dashboards often need a fixed-width sidebar and a flexible main area. The `sky-sidebar-layout` helper does this and collapses to a single column on small screens, so you do not have to write the breakpoint yourself.

## Avoid sideways scrolling

The most common responsive bug is a page that scrolls horizontally on phones. The usual causes are a fixed-width element, an image without a maximum width, or a very long unbroken string such as a URL. Skyee's base styles give images a maximum width of 100 percent. For wide tables, wrap them in a container with `overflow-x: auto`, and for code blocks keep the default behaviour, which scrolls inside the block.

## Test on real widths

Open your page and drag the browser window narrower. Look at 360, 768 and 1280 pixels, which stand for a small phone, a tablet and a laptop. The Components gallery has a device switch for this, and the Studio and the documentation pages are built the same way.

## Summary

Use `sky-container` for width, `sky-stack` and `sky-row` for small groups, `sky-auto-grid` for equal cards, the column grid for exact proportions, and prefixed classes (`sm`, `md`, `lg`) to change layout at a breakpoint.
