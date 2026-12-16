title: Accessible icons and buttons: labels, focus and contrast
description: Practical rules for making icon buttons usable with a keyboard and a screen reader, with copy-ready Skyee examples for decorative and meaningful icons.

Icons are small, and that is exactly why they cause accessibility problems. A person using a screen reader cannot see a picture of a trash can, so a button that contains only that picture is announced as "button" with no name. A keyboard user needs to see where focus is. A person with low vision needs enough contrast between the icon and its background. This guide covers the handful of rules that fix most of these problems.

## Rule 1: decorative icons are hidden

If an icon sits beside text that already explains it, the icon adds nothing for someone who cannot see it. Hide it from assistive technology with `aria-hidden="true"`:

```html
<button class="sky-btn">
  <i class="sky-icon sky-icon-download" aria-hidden="true"></i> Download
</button>
```

The button's name is "Download", read from the visible text.

## Rule 2: icon-only controls need a name

When a button holds only an icon, give the button a name with `aria-label`:

```html
<button class="sky-btn sky-square" aria-label="Delete item">
  <i class="sky-icon sky-icon-trash" aria-hidden="true"></i>
</button>
```

The label should say what the button does ("Delete item"), not what the picture shows ("Trash can"). For a link, use the same approach. If you prefer visible text for sighted users too, a short caption under the icon is even better, because it helps everyone understand the control.

## Rule 3: icons that carry meaning on their own

Sometimes an icon is content, for example a green check beside "Payment received" or a warning sign at the start of an alert. Add a text equivalent so the meaning is not lost:

```html
<span class="sky-badge">
  <i class="sky-icon sky-icon-check-circle" role="img" aria-label="Success"></i> Paid
</span>
```

Do not rely on colour alone. A red icon and a green icon look identical to someone with some kinds of colour blindness, so pair colour with a shape or a word.

## Rule 4: visible keyboard focus

Press the Tab key and watch the page: you should always be able to see which control is active. Skyee's buttons, links, inputs and tabs show a focus ring by default. If you write your own interactive element, do not remove the outline unless you replace it with something just as visible:

```css
.my-control:focus-visible {
  outline: 2px solid var(--sky-primary);
  outline-offset: 2px;
}
```

Use `:focus-visible` rather than `:focus`. It shows the ring for keyboard users but not on every mouse click.

## Rule 5: touch target size

Small icons are hard to tap. Aim for a target of at least 44 by 44 pixels on touch screens, even if the icon itself is 20 pixels. The `sky-square` button gives a comfortable target, and you can add padding around inline icon links with the spacing utilities.

## Rule 6: contrast

Text needs a contrast ratio of at least 4.5 to 1 against its background, and icons and the borders of form fields need at least 3 to 1. Because Skyee icons use `currentColor`, they inherit the text colour, so if your text passes, your icons do too. When you change `--sky-primary`, check the text on top of it; many online contrast checkers will take two colour values and give you the ratio.

## Rule 7: respect reduced motion

Some people feel unwell from animation. Skyee's animated utilities and the scroll-reveal effect switch themselves off when the device has "reduce motion" turned on. If you write your own animation, wrap it in a media query:

```css
@media (prefers-reduced-motion: no-preference) {
  .my-card { transition: transform .3s; }
}
```

## Quick test you can do in two minutes

1. Unplug the mouse idea: use only Tab, Shift+Tab, Enter and Space to operate the page.
2. Zoom the browser to 200 percent and check that nothing overlaps.
3. Turn on the screen reader that comes with your system (VoiceOver on Apple devices, TalkBack on Android, Narrator on Windows) and listen to a button that only has an icon.
4. Run an automatic checker such as the one in your browser's developer tools. It will not find everything, but it catches missing labels quickly.

## Summary

Hide decorative icons, label icon-only buttons by what they do, never use colour alone, keep the focus ring visible, make touch targets large, and check contrast. These habits cost almost nothing and make the page usable for many more people.
