# Skyee user guide — ready-to-paste code

CDN files (replace `YOUR-DOMAIN` with your site):
```
https://YOUR-DOMAIN/ui/skyee.min.css      https://YOUR-DOMAIN/ui/skyee.min.js
https://YOUR-DOMAIN/dist/skyee-icons.min.css
```
Icon: `<i class="sky-icon sky-icon-home"></i>` · Theme: `<body class="sky" data-sky-theme="midnight">`

## Plain HTML
```html
<link rel="stylesheet" href="https://YOUR-DOMAIN/ui/skyee.min.css">
<link rel="stylesheet" href="https://YOUR-DOMAIN/dist/skyee-icons.min.css">
<body class="sky">
  <button class="sky-btn sky-btn-primary"><i class="sky-icon sky-icon-download"></i> Download</button>
  <script src="https://YOUR-DOMAIN/ui/skyee.min.js"></script>
</body>
```
## React / Next.js
Copy `ui/skyee.min.css`, `ui/skyee.min.js`, `dist/skyee-icons.min.css` into your project, then:
```jsx
import './skyee.min.css'; import './skyee-icons.min.css';
export default () => <button className="sky-btn sky-btn-primary"><i className="sky-icon sky-icon-home" /> Home</button>;
```
(Next.js: import the CSS in `app/layout.jsx`; import `skyee.min.js` inside a `useEffect` or a client component.)
## Vue / Nuxt
```vue
<script setup>import './skyee.min.css'; import './skyee-icons.min.css'</script>
<template><button class="sky-btn sky-btn-primary"><i class="sky-icon sky-icon-home"/> Home</button></template>
```
## Svelte · Astro · Angular
Svelte/Astro: `import './skyee.min.css'` in the root layout, use the same class names.
Angular: add both CSS files to `styles` in `angular.json`, add `skyee.min.js` to `scripts`.
## WordPress
Upload the three files to your theme, then in `functions.php`:
```php
add_action('wp_enqueue_scripts', function () {
  wp_enqueue_style('skyee', get_theme_file_uri('skyee.min.css'));
  wp_enqueue_style('skyee-icons', get_theme_file_uri('skyee-icons.min.css'));
  wp_enqueue_script('skyee', get_theme_file_uri('skyee.min.js'), [], null, true);
});
```
## API key and secret (.env)
`npm run keys` makes `skyee_pk_…` (public) and `skyee_sk_…` (secret). Put the key in `VITE_SKYEE_API_KEY`, the secret in `SKYEE_API_SECRET` (never `VITE_`, never committed). See DEPLOY-GUIDE.md.
