title: How to draw your own SVG icon online with Skyee Creation Studio
description: A beginner-friendly walkthrough of Skyee's free online SVG icon maker: shapes, the polyline and freehand pens, the eraser, the 24px grid, and how to export an icon that matches the Skyee set.

Skyee Creation Studio is a free icon editor that runs in your browser. You do not need an account, and nothing you draw is uploaded: your work stays on your device. It is built for one job, making clean, single-colour icons that look at home next to the 1125 icons in the Skyee library. This guide explains the tools and a workflow that gives good results.

## Why a grid matters

The Studio's canvas is a 24 by 24 grid, the same grid every Skyee icon uses, drawn with a 2 pixel round stroke. Keeping to one grid and one stroke width is what makes a set of icons feel like a family. If you draw one icon on a huge canvas with a thin line and another on a small canvas with a thick line, they will not match when placed side by side.

Turn on snapping so that points land on the grid. Straight, aligned lines look sharper on screens than lines that sit between pixels.

## The drawing tools

- **Select** moves and resizes shapes. Click a shape, then drag it or its handles.
- **Line**, **Rectangle**, **Circle** and **Ellipse** draw the basic shapes with a click and a drag.
- **Polygon** and **Star** draw regular shapes; set the number of sides or points in the options bar.
- **Pen (polyline)**, shortcut P, draws straight segments: click to place each point and finish to complete the path. Use it for arrows, check marks and outlines.
- **Freehand pen**, shortcut B, follows your mouse, finger or stylus as you drag. When you let go, the line is smoothed and simplified, so a wobbly sketch becomes a clean curve with few points.
- **Eraser**, shortcut X, removes what you rub over. On lines drawn with the pens it cuts the line apart where you pass; on other shapes it removes the whole shape when touched. A slider in the options bar sets its size.

Every action can be undone with Ctrl or Cmd plus Z.

## A workflow that works

1. **Sketch loosely** with the freehand pen to get the idea down. Do not worry about neatness.
2. **Rebuild with shapes.** Most icons are a few circles, rectangles and lines. Redraw your sketch with those tools and snapping on, then delete the sketch with the eraser or the select tool.
3. **Keep a margin.** Leave about 2 pixels of empty space around the edge of the 24 pixel grid so the icon does not touch the border when it is placed in a button.
4. **Simplify.** If two lines say the same thing, remove one. Icons are read at 16 to 24 pixels, where fine detail turns into noise.
5. **Check it small.** Zoom out in the preview and look at the icon at its real size. If you cannot tell what it is, simplify again.

## Colour and export

The preview lets you try colours, but exported icons always use `currentColor`. That means the icon takes the text colour wherever you place it, so one file works in light and dark themes and inside coloured buttons.

When you are happy, use **Copy SVG** to put the markup on your clipboard, or download it as an `.svg` file. Paste the SVG straight into your HTML, or save the file and reference it with an image tag.

## Use it with Skyee

Inline SVG works anywhere:

```html
<button class="sky-btn">
  <!-- paste your copied SVG here -->
  Save
</button>
```

Make sure the SVG has `width="1em"` and `height="1em"`, or a `font-size`, so that it scales with the text like the built-in icons do.

## Contributing an icon

Skyee is open source. If you have drawn an icon that fits the set and the licence allows it, you can propose it for inclusion. The icons are stored in one data file in the project, which makes adding one a small change.

## Tips for beginners

- Start with outline icons. Filled shapes are harder to keep consistent at small sizes.
- Prefer round caps and round joins, as the rest of the set does.
- Mirror symmetrical icons carefully; use the grid lines, not your eye.
- Save versions as you go. A name such as `bell-v2` costs nothing.

## Summary

Draw on the 24 pixel grid with snapping, sketch with the freehand pen, rebuild with shapes, clean up with the eraser, check the icon at its real size, and copy the SVG. The result is a single-colour icon that follows your theme.
