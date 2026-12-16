title: Using Skyee icons and CSS in a React app
description: How to use Skyee icons and components in React or Next.js with the CDN files, a tiny Icon component, and a theme switcher. No extra packages.
 
Skyee does not need a React-specific package. It is plain CSS and one small JavaScript file, so it works in any React project, whether you use Vite, Create React App or Next.js. This guide shows the simplest setup, a small wrapper component, and the one thing to watch for with the JavaScript helpers.

## Load the files once

The easiest way is to link the files in the HTML shell of your app. In a Vite project that is `index.html`; in Next.js with the App Router it is the `<head>` in `app/layout.jsx`.

```html
<link rel="stylesheet" href="{SITE}/ui/skyee.min.css">
<link rel="stylesheet" href="{SITE}/dist/skyee-icons.min.css">
```

Then add the class `sky` to the element that wraps your app, usually `<body>`. This class turns on the Skyee base styles and the theme variables.

If you prefer to bundle the files, download them from the Download page, put them in your project and import them in your entry file:

```js
import './skyee.min.css';
import './skyee-icons.min.css';
```

## A tiny Icon component

Icons are just elements with classes, so a wrapper is only a few lines. It also gives you one place to handle accessibility:

```jsx
export function Icon({ name, size, label, className = '' }) {
  return (
    <i
      className={`sky-icon sky-icon-${name} ${className}`}
      style={size ? { fontSize: size } : undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
```

Use it like this:

```jsx
<button className="sky-btn">
  <Icon name="download" /> Download
</button>

<button className="sky-btn sky-square" aria-label="Settings">
  <Icon name="sliders" />
</button>
```

Because the icon takes the colour of its parent, you do not need props for colour. Put the icon in a coloured element and it follows.

## Components are just markup

Every Skyee component is a block of HTML with classes. In JSX the only change is `className` instead of `class`:

```jsx
export function Alert({ children }) {
  return (
    <div className="sky-alert sky-success">
      <Icon name="check-circle" />
      <div>{children}</div>
    </div>
  );
}
```

Copy any component from the Components gallery, switch `class` to `className`, and make the dynamic parts props.

## Switching themes

Skyee has 50 themes, including dark ones, and a theme is applied with the `data-sky-theme` attribute on any element. In React you can keep the choice in state and save it for the next visit:

```jsx
import { useEffect, useState } from 'react';

export function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'navy');
  useEffect(() => {
    document.documentElement.setAttribute('data-sky-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);
  return [theme, setTheme];
}
```

Pass any theme name, such as `midnight`, `ocean` or `kasavu`, to `setTheme`. In Next.js, read `localStorage` inside the effect only, since the server has no `localStorage`.

## The JavaScript helpers

For overlays, tabs and toasts Skyee ships `skyee.min.js`. It looks at the page for `data-sky-*` attributes, for example `data-sky-toggle="modal"`, and it attaches its handlers once when the page loads. React creates elements later, so for components that render after load, one of two approaches works well:

- Use plain React state for things like modals and tabs, and use Skyee only for the look. This is the most predictable.
- Load the script once and call the `Skyee` functions yourself, for example `Skyee.toast('Saved')`, from event handlers.

Whichever you choose, load `skyee.min.js` with `defer` so it runs after the document is ready.

## Summary

Link two stylesheets, add `sky` to the body, copy markup from the gallery and change `class` to `className`. Use `data-sky-theme` for themes, and keep Skyee's JavaScript for toasts and simple helpers. No wrapper library is needed.
