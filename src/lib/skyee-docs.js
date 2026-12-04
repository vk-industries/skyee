/* Skyee documentation content. To add a docs page: add one page object to a section below — no other file needs to change.
   page = { id, title, intro, blocks: [ {t:'h', x} | {t:'p', x} | {t:'demo', html, minH?} | {t:'code', lang, x} | {t:'table', head, rows} | {t:'note', x, kind?} ] }
   `{CDN}` inside text/code is replaced with your real CDN address at runtime. */
import { PALETTE, FONTS, TYPES, SHADES } from './skyee-design.js';
const h = (x) => ({ t: 'h', x });
const p = (x) => ({ t: 'p', x });
const demo = (html, minH) => ({ t: 'demo', html: html.trim(), minH });
const code = (lang, x) => ({ t: 'code', lang, x: x.trim() });
const table = (head, rows) => ({ t: 'table', head, rows });
const note = (x, kind) => ({ t: 'note', x, kind });
const U = (id, title, intro, blocks) => ({ id, title, intro, blocks });


const swatchRows = (list) => list.map(({ name, shades }) => `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><b style="width:72px;font-size:12px">${name}</b><div style="display:grid;grid-template-columns:repeat(10,1fr);flex:1;gap:3px">${shades.map((x) => `<div class="sky-bg-${name}-${x.shade}" title="sky-bg-${name}-${x.shade} ${x.hex}" style="height:30px;border-radius:6px"></div>`).join('')}</div></div>`).join('');
const typeRows = (list) => `<div class="sky-stack" style="gap:14px">${list.map(([k, , sample]) => `<div style="border-bottom:1px solid var(--sky-line);padding-bottom:10px"><code style="font-size:11px;color:var(--sky-muted)">sky-type-${k}</code><div class="sky-type-${k}">${sample}</div></div>`).join('')}</div>`;
const fontRows = `<div class="sky-stack" style="gap:10px">${FONTS.map(([k, , label]) => `<div class="sky-row sky-between sky-items-center"><span class="sky-font-${k}" style="font-size:22px">${label}: The quick brown fox</span><code>sky-font-${k}</code></div>`).join('')}</div>`;
const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };

const box = (cls, label) => `<div class="${cls}" style="min-height:44px">${label}</div>`;

export const DOCS = [
  /* ═════════════ GETTING STARTED ═════════════ */
  { id: 'getting-started', title: 'Getting started', ic: 'rocket', pages: [
    U('introduction', 'Introduction', 'Skyee is one free, open-source ecosystem: a CSS library, 1100+ icons and a design studio. Build complete, responsive, interactive pages without writing custom CSS or JavaScript.', [
      h('What you get'),
      table(['Part', 'What it is'], [['Skyee CSS', 'Components, layout, forms, helpers and utilities. About 20 KB gzipped. No build step.'], ['Skyee Icons', '1100+ SVG icons on a 24px grid. Use them as <i class="sky-icon sky-icon-home"></i>, SVG, sprite or React.'], ['Creation Studio', 'Draw and export your own icons in the browser.'], ['Themes', '50 ready themes plus a live theme builder. Light and dark.'], ['Skyee JS', '5 KB script for modals, offcanvas, dropdowns, tabs, toasts and more — driven by data- attributes.']]),
      h('Why developers pick Skyee'),
      table(['Pain point', 'How Skyee solves it'], [['Overriding framework styles with !important', 'CSS cascade layers: your own CSS always wins, with no !important.'], ['Huge CSS files', 'Small by design. Only one stylesheet and one tiny script.'], ['Dark mode is extra work', 'Every theme has a dark twin. Switch with one attribute.'], ['Accessibility added late', 'Focus traps, ARIA, Escape key, reduced-motion and contrast built in.'], ['Icons and CSS from different vendors', 'One ecosystem, one look, one CDN.'], ['Hard to start', 'Copy a template, paste two lines, done.']]),
    ]),
    U('install', 'Install', 'Pick the way that suits your project. All four give the same result.', [
      h('1 · CDN (fastest)'),
      p('Paste these two lines in your <head> and one before </body>. No account, no build step.'),
      code('html', `<link rel="stylesheet" href="{CDN}skyee.min.css">\n<link rel="stylesheet" href="{ICONS}skyee-icons.min.css">\n...\n<body class="sky">\n  ...\n  <script src="{CDN}skyee.min.js" defer></script>\n</body>`),
      h('2 · npm'),
      code('bash', `npm install skyee skyee-icons`),
      code('js', `import 'skyee/skyee.min.css';\nimport 'skyee-icons/skyee-icons.min.css';\nimport 'skyee/skyee.min.js';`),
      h('3 · Download'),
      p('Open the Download page and save skyee.min.css and skyee.min.js to your project. They work offline.'),
      h('4 · Starter template'),
      p('Open Components → Templates, pick a landing page, dashboard, login, blog, portfolio, docs, pricing or 404 page, and copy the HTML.'),
      note('Add class="sky" to <body>. This turns on the base styles, fonts and the selected theme.'),
    ]),
    U('quick-start', 'Quick start', 'A complete page in 20 lines. Try it live, then copy it.', [
      demo(`<header class="sky-nav"><div class="sky-nav-in"><a class="sky-brand" href="#">Acme</a><nav class="sky-nav-links"><a href="#">Home</a><a href="#">Pricing</a></nav><div class="sky-nav-end"><button class="sky-btn sky-sm">Sign up</button></div></div></header>
<section class="sky-hero sky-center-text"><div class="sky-container-sm sky-stack"><span class="sky-eyebrow">New</span><h1>Design faster with Skyee</h1><p class="sky-lead">Components, themes and icons in one place.</p><div class="sky-row" style="justify-content:center"><button class="sky-btn sky-lg">Get started</button><button class="sky-btn sky-outline sky-lg">Docs</button></div></div></section>`, 300),
      code('html', `<!doctype html>\n<html lang="en" data-sky-theme="navy">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <link rel="stylesheet" href="{CDN}skyee.min.css">\n</head>\n<body class="sky">\n  <section class="sky-hero sky-center-text">\n    <div class="sky-container-sm sky-stack">\n      <h1>Design faster with Skyee</h1>\n      <button class="sky-btn sky-lg">Get started</button>\n    </div>\n  </section>\n  <script src="{CDN}skyee.min.js" defer></script>\n</body>\n</html>`),
    ]),
    U('frameworks', 'Frameworks & platforms', 'Skyee is plain CSS and HTML, so it works everywhere. Import it once, then use the class names.', [
      table(['Platform', 'How to use Skyee'], [
        ['React / Next.js', "import 'skyee/skyee.min.css' in your root layout; use className=\"sky-btn\". Import 'skyee/skyee.min.js' in a useEffect or client component."],
        ['Vue / Nuxt', "import 'skyee/skyee.min.css' in main.js (or nuxt.config css: []); use class=\"sky-btn\"."],
        ['Svelte / SvelteKit', "import 'skyee/skyee.min.css' in +layout.svelte."],
        ['Angular', 'Add skyee.min.css to "styles" in angular.json.'],
        ['Astro / 11ty / Hugo / Jekyll', 'Add the CDN <link> in your base layout.'],
        ['WordPress / Shopify / Webflow', 'Paste the CDN <link> into header custom code; use HTML blocks.'],
        ['Email & no-code tools', 'Use the CDN link in any tool that allows custom HTML.'],
        ['Figma', 'Import tokens.json (design tokens) from the Download page.'],
        ['AI tools (ChatGPT, Claude, Cursor)', 'Point them to /llms.txt — the full class list in plain text.'],
      ]),
      code('jsx', `// React example\nimport 'skyee/skyee.min.css';\n\nexport default function App() {\n  return <button className="sky-btn sky-lg">Hello Skyee</button>;\n}`),
    ]),
    U('browser-support', 'Browser support', 'Skyee uses modern CSS: cascade layers, color-mix, :has and logical properties.', [
      table(['Browser', 'Version'], [['Chrome / Edge', '111+'], ['Safari / iOS', '16.4+'], ['Firefox', '113+'], ['Samsung Internet', '22+']]),
      note('Older browsers still show readable, unstyled-but-usable pages because Skyee never hides content behind JavaScript.'),
    ]),
  ] },

  /* ═════════════ GUIDES ═════════════ */
  { id: 'guides', title: 'Guides', ic: 'book', pages: [
    U('responsive', 'Responsive design', 'Skyee is mobile-first. Everything starts as a single column and grows with the screen. Add the sm-, md- or lg- prefix to a layout utility to apply it from that width up.', [
      demo(`<div class="sky-grid" style="--sky-cols:12"><div class="sky-md-6 sky-p-4 sky-bg-soft sky-rounded">Half on desktop</div><div class="sky-md-6 sky-p-4 sky-bg-soft sky-rounded">Half on desktop</div></div>
<div class="sky-flex sky-flex-col sky-md-flex-row sky-gap-4 sky-mt-4"><div class="sky-p-4 sky-bg-soft sky-rounded sky-flex-1">Stacked on phone</div><div class="sky-p-4 sky-bg-soft sky-rounded sky-flex-1">Row on desktop</div></div>`, 200),
      table(['Prefix', 'Applies'], [['(none)', 'All screen sizes'], ['sm-', '640px and up (large phones, tablets)'], ['md-', '960px and up (laptops, desktops)'], ['lg-', '1200px and up (wide screens)']]),
      p('Use the device buttons in the component browser to preview 390px, 768px and desktop widths.'),
    ]),
    U('dark-mode', 'Dark mode', 'Every theme has a dark twin. Set data-sky-theme on <html> — or let Skyee.setTheme do it and remember the choice.', [
      code('html', `<html data-sky-theme="navy">      <!-- light -->\n<html data-sky-theme="midnight">  <!-- dark -->\n<html data-sky-theme="ocean-dark"> <!-- dark twin of "ocean" -->`),
      code('js', `Skyee.setTheme('midnight');             // switches and saves\n// follow the visitor's system setting\nconst dark = matchMedia('(prefers-color-scheme: dark)').matches;\nSK.setTheme(dark ? 'midnight' : 'navy');`),
      demo(`<button class="sky-btn" data-sky-toggle="theme">Toggle light / dark</button>`, 90),
    ]),
    U('accessibility', 'Accessibility', 'Skyee follows WCAG 2.2 AA by default.', [
      table(['Feature', 'Detail'], [['Focus', 'Visible focus ring on every interactive element.'], ['Modals & offcanvas', 'Focus is trapped inside, Escape closes, focus returns to the trigger.'], ['Colour contrast', 'Black text on white (navy theme) and tested contrast in every theme.'], ['Motion', 'prefers-reduced-motion switches animation off.'], ['Screen readers', 'Roles, aria-expanded, aria-controls and live regions on toasts.'], ['Touch', 'Buttons and inputs are at least 40px tall.']]),
      note('Always add a text label or aria-label to icon-only buttons.'),
    ]),
    U('performance', 'Performance & SEO', 'Small files, no render-blocking JavaScript and clean markup.', [
      table(['Tip', 'Why'], [['Use the .min.css and .min.js files', 'About 20 KB of CSS and 5 KB of JS after gzip.'], ['Add defer to the script', 'The page paints before the script runs.'], ['Use the icon sprite or per-icon SVG for few icons', 'Avoids loading the whole icon font.'], ['Self-host on a CDN with cache headers', 'Cloudflare Pages does this automatically.'], ['Use semantic HTML (header, nav, main, footer)', 'Better SEO and accessibility.']]),
    ]),
    U('design-tokens', 'Figma & design tokens', 'Designers and developers use the same values.', [
      p('Download tokens.json from the Download page. It lists every colour, radius, shadow and spacing value for all 50 themes. Import it with a Figma tokens plugin, Style Dictionary or Tokens Studio.'),
      code('json', `{ "navy": { "primary": "#051329", "bg": "#ffffff", "radius": "12px" } }`),
    ]),
  ] },

  /* ═════════════ CUSTOMIZE ═════════════ */
  { id: 'customize', title: 'Customize', ic: 'sliders', pages: [
    U('themes', 'Themes', 'Choose from 50 themes or build your own in the live Theme builder.', [
      code('html', `<html data-sky-theme="forest">`),
      p('Brand themes: navy (default), midnight, ocean, forest, sunset, rose, lavender, kasavu, backwater, mono. Plus 20 hues with -dark twins.'),
      demo(`<div class="sky-row"><button class="sky-btn">Primary</button><button class="sky-btn sky-outline">Outline</button><span class="sky-badge">Badge</span></div>`, 90),
      p('Open Components → Themes to preview and export a theme.'),
    ]),
    U('variables', 'CSS variables', 'Everything is a CSS variable. Override a few and the entire library follows.', [
      code('css', `:root {\n  --sky-primary: #051329;   /* buttons, links, focus */\n  --sky-accent: #1d4ed8;\n  --sky-bg: #fff;           /* page */\n  --sky-surface: #fff;      /* cards */\n  --sky-text: #000;\n  --sky-radius: 12px;       /* corner size */\n}`),
      table(['Variable', 'Controls'], [['--sky-primary / --sky-primary-ink', 'Main colour and the text colour on top of it'], ['--sky-accent', 'Secondary highlight'], ['--sky-bg, --sky-surface, --sky-surface-2', 'Page, card and soft background'], ['--sky-text, --sky-muted', 'Body and secondary text'], ['--sky-line, --sky-line-strong', 'Borders'], ['--sky-success / danger / warning / info', 'Status colours'], ['--sky-radius, --sky-radius-sm, --sky-radius-lg', 'Corner roundness'], ['--sky-shadow', 'Default shadow'], ['--sky-gap', 'Spacing in grid, stack and row']]),
    ]),
    U('overrides', 'Overriding styles', 'No !important wars. Skyee puts everything in cascade layers, and styles outside a layer always win.', [
      code('css', `/* your CSS — no layer needed */\n.sky-btn { text-transform: uppercase; }   /* wins over Skyee automatically */`),
      table(['Layer (low → high priority)', 'Contents'], [['sky.tokens', 'Variables and themes'], ['sky.base', 'Reset, typography, body'], ['sky.layout', 'Container, grid, stack'], ['sky.components', 'Buttons, cards, modals…'], ['sky.utilities', 'Single-purpose helper classes']]),
    ]),
    U('palette', 'Colour palette (230 colours)', '23 hues in 10 shades each (50 → 900). Every colour is a CSS variable and has text, background and border classes.', [
      table(['Use', 'Example'], [['Text', 'sky-text-teal-600'], ['Background', 'sky-bg-rose-100'], ['Border', 'sky-border-blue-300'], ['CSS variable', 'var(--sky-indigo-500)']]),
      demo(swatchRows(PALETTE.slice(0, 12)), 480), demo(swatchRows(PALETTE.slice(12)), 440),
      note('Hover a swatch to see its class name and hex value. The brand navy is navy-900 (#051329).'),
    ]),
    U('fonts', 'Fonts', 'Skyee uses the system font stack — instant, private and free of font licences.', [
      code('css', `:root { --sky-font: "Inter", system-ui, sans-serif; }`),
      note('Self-host your web font to keep pages private and fast. Avoid third-party font CDNs if you use AdSense in the EU: they need consent too.'),
    ]),
  ] },

  /* ═════════════ LAYOUT ═════════════ */
  { id: 'layout', title: 'Layout', ic: 'layout', pages: [
    U('container', 'Container', 'Centres content and sets a readable maximum width.', [
      demo(`<div class="sky-container sky-p-4 sky-bg-soft sky-rounded">.sky-container — wide</div><div class="sky-container-sm sky-p-4 sky-bg-soft sky-rounded sky-mt-2">.sky-container-sm — narrow, good for articles</div>`, 140),
      table(['Class', 'Max width'], [['.sky-container', '1200px'], ['.sky-container-sm', '720px'], ['.sky-section', 'Vertical padding for a page section']]),
    ]),
    U('grid', 'Grid', 'A 12-column grid. Columns stack on phones and sit side by side from 960px (md).', [
      demo(`<div class="sky-grid"><div class="sky-md-4 sky-p-4 sky-bg-soft sky-rounded">4</div><div class="sky-md-4 sky-p-4 sky-bg-soft sky-rounded">4</div><div class="sky-md-4 sky-p-4 sky-bg-soft sky-rounded">4</div></div>
<div class="sky-grid sky-mt-4"><div class="sky-md-8 sky-p-4 sky-bg-soft sky-rounded">8</div><div class="sky-md-4 sky-p-4 sky-bg-soft sky-rounded">4</div></div>`, 180),
      table(['Class', 'Use'], [['.sky-grid', '12-column grid'], ['.sky-md-3 / 4 / 6 / 8 / 9', 'Column width from 960px'], ['.sky-sm-3 / 4 / 6 / 8', 'Column width from 640px'], ['.sky-grid-cols-1…12', 'Equal columns (utility)'], ['.sky-gap-N', 'Space between items']]),
    ]),
    U('auto-grid', 'Auto grid', 'Cards that wrap by themselves — no breakpoints needed.', [
      demo(`<div class="sky-auto-grid" style="--sky-min:160px"><div class="sky-card sky-card-body">One</div><div class="sky-card sky-card-body">Two</div><div class="sky-card sky-card-body">Three</div><div class="sky-card sky-card-body">Four</div></div>`, 160),
      code('html', `<div class="sky-auto-grid" style="--sky-min:240px"> ... </div>`),
    ]),
    U('stack-row', 'Stack & row', 'Quick vertical and horizontal spacing without margins.', [
      demo(`<div class="sky-stack"><div class="sky-p-3 sky-bg-soft sky-rounded">Stacked 1</div><div class="sky-p-3 sky-bg-soft sky-rounded">Stacked 2</div></div><div class="sky-row sky-mt-4"><button class="sky-btn">One</button><button class="sky-btn sky-outline">Two</button><button class="sky-btn sky-ghost">Three</button></div>`, 190),
      table(['Class', 'Use'], [['.sky-stack', 'Vertical list with a gap'], ['.sky-row / .sky-cluster', 'Horizontal wrap with a gap'], ['.sky-between', 'Push items apart']]),
    ]),
    U('sidebar-layout', 'Sidebar layout', 'Docs, dashboards and settings pages: a fixed sidebar and a main area.', [
      demo(`<div class="sky-sidebar-layout" style="min-height:200px"><aside class="sky-sidebar"><nav class="sky-menu"><a href="#" aria-current="page">Overview</a><a href="#">Reports</a><a href="#">Settings</a></nav></aside><main class="sky-p-4"><h3>Main content</h3><p class="sky-text-muted">The sidebar becomes a drawer on phones.</p></main></div>`, 240),
    ]),
    U('breakpoints', 'Breakpoints & z-index', 'Three mobile-first breakpoints keep CSS easy to reason about.', [
      table(['Name', 'Range'], [['sm', '≥ 640px'], ['md', '≥ 960px'], ['lg', '≥ 1200px']]),
      table(['Layer', 'z-index'], [['Sticky nav', '30'], ['Dropdown', '40'], ['Offcanvas & backdrop', '50'], ['Modal', '60'], ['Toast', '70']]),
    ]),
  ] },

  /* ═════════════ CONTENT ═════════════ */
  { id: 'content', title: 'Content', ic: 'type', pages: [
    U('typography', 'Typography', 'Headings, lead text, lists, links, small text and inline code.', [
      demo(`<h1>Heading 1</h1><h2>Heading 2</h2><h3>Heading 3</h3><p class="sky-lead">Lead paragraph for introductions.</p><p>Body text with a <a href="#">link</a>, <strong>bold</strong>, <em>italic</em>, <code>code</code> and <kbd>Ctrl</kbd>+<kbd>K</kbd>.</p><ul><li>List item</li><li>List item</li></ul>`, 340),
    ]),
    U('type-presets', 'Typography presets (60)', '12 font stacks and 48 ready text styles: displays, headlines, titles, body, captions, labels, quotes, numbers and special effects. Apply one class — no CSS needed.', [
      h('Font stacks'), p('Use sky-font-{name}. They use fonts already installed on the device, so there is nothing to download.'), demo(fontRows, 460),
      h('Text styles'), ...chunk(TYPES, 12).flatMap((part, i) => [p(`Styles ${i * 12 + 1}–${i * 12 + part.length}`), demo(typeRows(part), 620)]),
    ]),
    U('prose', 'Prose (articles)', 'Wrap long-form content in .sky-prose for comfortable reading.', [
      demo(`<article class="sky-prose"><h2>Why Skyee?</h2><p>Write plain HTML — headings, paragraphs, lists, images and code — and it looks good automatically.</p><blockquote class="sky-quote">Good design is obvious. Great design is transparent.<cite>— Joe Sparano</cite></blockquote><p>Inline <code>code</code> and <a href="#">links</a> are styled too.</p></article>`, 280),
    ]),
    U('images', 'Images & figures', 'Responsive images, thumbnails and captions.', [
      demo(`<figure class="sky-figure" style="max-width:320px"><svg class="sky-img-fluid sky-rounded" viewBox="0 0 320 160"><rect width="320" height="160" fill="#051329"/><circle cx="160" cy="80" r="40" fill="#fff"/></svg><figcaption>A figure with a caption.</figcaption></figure>`, 240),
      table(['Class', 'Use'], [['.sky-img-fluid', 'Scales down to its container'], ['.sky-img-thumb', 'Bordered thumbnail'], ['.sky-img-round', 'Circle avatar-style image'], ['.sky-figure', 'Image + caption'], ['.sky-object-cover', 'Fill a box without stretching']]),
    ]),
    U('tables', 'Tables', 'Clean tables that scroll on small screens.', [
      demo(`<div class="sky-table-wrap"><table class="sky-table"><thead><tr><th>Plan</th><th>Price</th><th>Users</th></tr></thead><tbody><tr><td>Free</td><td>$0</td><td>1</td></tr><tr><td>Team</td><td>$9</td><td>10</td></tr></tbody></table></div>`, 170),
    ]),
    U('code-blocks', 'Code & kbd', 'Show code and keyboard shortcuts.', [
      demo(`<p>Press <kbd>Ctrl</kbd> + <kbd>K</kbd> to open the command palette.</p><pre class="sky-code"><code>npm install skyee</code></pre>`, 150),
    ]),
    U('icons', 'Icons', 'Use any of the 1100+ Skyee Icons inline.', [
      demo(`<div class="sky-row" style="font-size:28px"><i class="sky-icon sky-icon-home"></i><i class="sky-icon sky-icon-heart"></i><i class="sky-icon sky-icon-star"></i><i class="sky-icon sky-icon-bell"></i><i class="sky-icon sky-icon-rocket"></i><i class="sky-icon sky-icon-skyee"></i></div>`, 100),
      code('html', `<i class="sky-icon sky-icon-heart"></i>\n<button class="sky-btn"><i class="sky-icon sky-icon-download"></i> Download</button>`),
      p('Browse all icons on the Icons page. Icons inherit the text colour and size.'),
    ]),
  ] },

  /* ═════════════ FORMS ═════════════ */
  { id: 'forms', title: 'Forms', ic: 'edit', pages: [
    U('inputs', 'Inputs & textarea', 'Text inputs with labels, hints and sizes.', [
      demo(`<div class="sky-form-grid"><div class="sky-field"><label class="sky-label sky-required" for="a">Email</label><input id="a" class="sky-input" type="email" placeholder="you@example.com"><span class="sky-hint">We never share it.</span></div><div class="sky-field"><label class="sky-label" for="b">Message</label><textarea id="b" class="sky-textarea" rows="3"></textarea></div></div><div class="sky-row sky-mt-4"><input class="sky-input sky-input-sm" placeholder="Small" style="max-width:140px"><input class="sky-input sky-input-lg" placeholder="Large" style="max-width:180px"></div>`, 250),
    ]),
    U('select-checks', 'Select, checks & switches', 'Native controls with Skyee styling and full keyboard support.', [
      demo(`<div class="sky-stack"><select class="sky-select"><option>Choose…</option><option>One</option></select><label class="sky-check"><input type="checkbox" checked> Remember me</label><label class="sky-check"><input type="radio" name="r" checked> Option A</label><label class="sky-switch"><input type="checkbox" checked><span></span> Notifications</label><input type="range" class="sky-range"></div>`, 240),
    ]),
    U('input-groups', 'Input groups', 'Add icons, text or buttons next to an input.', [
      demo(`<div class="sky-input-group"><input class="sky-input" placeholder="Search icons"><button class="sky-btn">Search</button></div><div class="sky-input-icon sky-mt-4"><i class="sky-icon sky-icon-mail"></i><input class="sky-input" placeholder="Email with icon"></div>`, 160),
    ]),
    U('validation', 'Validation', 'Use .sky-valid and .sky-invalid with a message.', [
      demo(`<div class="sky-field"><input class="sky-input sky-invalid" value="not-an-email"><span class="sky-invalid-msg">Enter a valid email address.</span></div><div class="sky-field sky-mt-4"><input class="sky-input sky-valid" value="hello@skyee.dev"><span class="sky-valid-msg">Looks good.</span></div>`, 170),
      note('Pair with the browser\'s native required, pattern and type attributes — they work without JavaScript.'),
    ]),
    U('special-inputs', 'OTP, file drop & chips', 'Interactive inputs ready to use.', [
      demo(`<div class="sky-otp" data-sky-otp><input maxlength="1" inputmode="numeric"><input maxlength="1" inputmode="numeric"><input maxlength="1" inputmode="numeric"><input maxlength="1" inputmode="numeric"></div><label class="sky-dropzone sky-mt-4"><input type="file" hidden><i class="sky-icon sky-icon-upload"></i> Drop a file or click to upload</label>`, 190),
    ]),
    U('fieldset', 'Fieldset & form layout', 'Group related fields.', [
      demo(`<fieldset class="sky-fieldset"><legend>Billing</legend><div class="sky-form-grid"><input class="sky-input" placeholder="Name"><input class="sky-input" placeholder="City"></div></fieldset>`, 150),
    ]),
  ] },

  /* ═════════════ HELPERS ═════════════ */
  { id: 'helpers', title: 'Helpers', ic: 'wrench', pages: [
    U('javascript', 'JavaScript API', 'No code needed for most things — use data attributes. Call the Skyee object for the rest.', [
      table(['Call', 'Does'], [['Skyee.open(sel)', 'Open a modal or offcanvas'], ['Skyee.close(sel)', 'Close it'], ['Skyee.toast(text, kind)', 'Show a toast (success, danger, warning, info)'], ['Skyee.setTheme(name)', 'Switch and remember a theme'], ['Skyee.palette()', 'Open the command palette (Ctrl/⌘ K)'], ['Skyee.version', 'Library version']]),
      demo(`<div class="sky-row"><button class="sky-btn" onclick="Skyee.toast('Saved!','success')">Show toast</button><button class="sky-btn sky-outline" data-sky-toggle="modal" data-sky-target="#m1">Open modal</button></div>
<div class="sky-modal" id="m1"><div class="sky-modal-box"><div class="sky-modal-head"><h3>Hello</h3></div><div class="sky-modal-body">Focus is trapped here. Press Escape to close.</div><div class="sky-modal-foot"><button class="sky-btn" data-sky-close>Close</button></div></div></div>`, 130),
    ]),
    U('data-attributes', 'Data attributes', 'Wire up behaviour straight from HTML.', [
      table(['Attribute', 'Example'], [['data-sky-toggle="modal"', 'Opens the element in data-sky-target'], ['data-sky-toggle="offcanvas"', 'Slide-in panel'], ['data-sky-toggle="dropdown"', 'Dropdown menu'], ['data-sky-toggle="collapse"', 'Accordion / collapse'], ['data-sky-toggle="toast"', 'Shows a toast'], ['data-sky-toggle="theme"', 'Switches light / dark'], ['data-sky-close', 'Closes the parent overlay'], ['data-sky-copy', 'Copies text to the clipboard']]),
    ]),
    U('a11y-helpers', 'Accessibility helpers', 'Small classes that help everyone.', [
      demo(`<a class="sky-skip" href="#main">Skip to content</a><button class="sky-btn sky-square" aria-label="Settings"><i class="sky-icon sky-icon-sliders"></i><span class="sky-visually-hidden">Settings</span></button>`, 100),
      table(['Class', 'Use'], [['.sky-visually-hidden / .sky-sr', 'Hidden visually, read by screen readers'], ['.sky-skip', 'Skip link, appears on focus'], ['.sky-focus-ring', 'Adds the visible focus ring']]),
    ]),
    U('misc-helpers', 'Other helpers', 'Handy extras.', [
      demo(`<div class="sky-card sky-card-body sky-relative"><h4>Whole card is a link</h4><a class="sky-stretched-link" href="#">Read more</a></div><div class="sky-row sky-mt-4" style="height:32px"><span>One</span><span class="sky-vr"></span><span>Two</span></div>`, 170),
      table(['Class', 'Use'], [['.sky-stretched-link', 'Make a whole card clickable'], ['.sky-vr', 'Vertical divider'], ['.sky-clearfix', 'Clear floats'], ['.sky-full-bleed', 'Edge-to-edge inside a container'], ['.sky-safe-top / .sky-safe-bottom', 'Phone notch padding'], ['.sky-print-hide', 'Hide when printing']]),
    ]),
  ] },

  /* ═════════════ UTILITIES ═════════════ */
  { id: 'utilities', title: 'Utilities', ic: 'zap', pages: [
    U('overview', 'Utilities overview', 'Single-purpose classes for fast tweaks. They sit in the highest layer, so they always win over components.', [
      table(['Group', 'Examples'], [['Layout', 'sky-flex, sky-grid, sky-relative, sky-overflow-hidden, sky-z-10'], ['Flex & grid', 'sky-justify-between, sky-items-center, sky-grid-cols-3, sky-col-span-2'], ['Color', 'sky-text-primary, sky-bg-soft, sky-border-danger, sky-opacity-50'], ['Sizing', 'sky-w-full, sky-w-1-2, sky-h-screen, sky-max-w-lg, sky-size-12'], ['Spacing', 'sky-m-4, sky-px-6, sky-mt-2, sky-gap-3, sky-mx-auto'], ['Type', 'sky-text-xl, sky-fw-bold, sky-leading-tight, sky-line-clamp-2'], ['Borders', 'sky-border, sky-rounded-lg, sky-ring-2, sky-divide-y'], ['Interactions', 'sky-cursor-pointer, sky-select-none, sky-hover-lift, sky-snap-x'], ['Effects', 'sky-shadow-md, sky-blur-sm, sky-transition, sky-scale-105, sky-grayscale']]),
      p('Every utility works with every theme and in dark mode. Prefix with sm-, md- or lg- for layout utilities that change per screen size.'),
    ]),
    U('layout', 'Layout utilities', 'Display, position, overflow, z-index, float, visibility, columns, aspect ratio and object fit.', [
      demo(`<div class="sky-flex sky-gap-2"><span class="sky-p-2 sky-bg-soft sky-rounded sky-block">block</span><span class="sky-p-2 sky-bg-soft sky-rounded sky-inline-block">inline-block</span></div><div class="sky-relative sky-bg-soft sky-rounded sky-mt-4" style="height:80px"><span class="sky-absolute sky-top-0 sky-right-0 sky-p-2 sky-bg-primary sky-rounded">absolute top-right</span></div><div class="sky-aspect-16-9 sky-bg-primary sky-rounded sky-mt-4" style="max-width:240px"></div>`, 240),
      table(['Group', 'Classes'], [['Display', 'sky-block, sky-inline, sky-inline-block, sky-flex, sky-inline-flex, sky-grid, sky-contents, sky-d-none'], ['Position', 'sky-static, sky-relative, sky-absolute, sky-fixed, sky-sticky, sky-inset-0, sky-top-0, sky-right-0, sky-bottom-0, sky-left-0'], ['Overflow', 'sky-overflow-auto / hidden / scroll / visible (and -x / -y)'], ['z-index', 'sky-z-0, 10, 20, 30, 40, 50, 100'], ['Float', 'sky-float-left, sky-float-right, sky-float-none, sky-clearfix'], ['Visibility', 'sky-visible, sky-invisible'], ['Columns', 'sky-columns-2, 3, 4'], ['Aspect ratio', 'sky-aspect-square, sky-aspect-video, sky-aspect-4-3, 3-2, 16-9, 21-9'], ['Object fit', 'sky-object-cover, contain, fill, none, scale-down']]),
    ]),
    U('flex-grid', 'Flex & grid utilities', 'Align and distribute items.', [
      demo(`<div class="sky-flex sky-justify-between sky-items-center sky-p-3 sky-bg-soft sky-rounded"><span>Left</span><span>Centre-aligned</span><span>Right</span></div>
<div class="sky-grid-cols-3 sky-gap-3 sky-mt-4"><div class="sky-col-span-2 sky-p-3 sky-bg-soft sky-rounded">col-span-2</div><div class="sky-p-3 sky-bg-soft sky-rounded">1</div></div>
<div class="sky-flex sky-gap-2 sky-mt-4"><div class="sky-p-3 sky-bg-soft sky-rounded sky-order-2">order 2</div><div class="sky-p-3 sky-bg-soft sky-rounded sky-order-1">order 1</div></div>`, 220),
      table(['Group', 'Classes'], [['Direction & wrap', 'sky-flex-row, sky-flex-col, sky-flex-row-reverse, sky-flex-col-reverse, sky-flex-wrap, sky-flex-nowrap'], ['Grow / shrink', 'sky-flex-1, sky-flex-auto, sky-flex-none, sky-grow, sky-grow-0, sky-shrink, sky-shrink-0'], ['Justify', 'sky-justify-start / center / end / between / around / evenly'], ['Align items', 'sky-items-start / center / end / stretch / baseline'], ['Align content / self', 'sky-content-*, sky-self-*'], ['Grid columns / rows', 'sky-grid-cols-1…12, sky-grid-rows-1…6'], ['Span', 'sky-col-span-1…12, sky-col-span-full, sky-row-span-1…6'], ['Order', 'sky-order-0…5, sky-order-first, sky-order-last'], ['Gap', 'sky-gap-0…12, sky-gap-x-N, sky-gap-y-N'], ['Centre', 'sky-place-center']]),
    ]),
    U('color', 'Color utilities', 'Text, background, border and fill colours that follow the active theme.', [
      demo(`<div class="sky-row"><span class="sky-p-2 sky-rounded sky-bg-primary">primary</span><span class="sky-p-2 sky-rounded sky-bg-success">success</span><span class="sky-p-2 sky-rounded sky-bg-danger">danger</span><span class="sky-p-2 sky-rounded sky-bg-warning">warning</span><span class="sky-p-2 sky-rounded sky-bg-info">info</span></div><p class="sky-text-primary sky-mt-4">text-primary</p><p class="sky-text-muted">text-muted</p><div class="sky-bg-gradient-primary sky-p-4 sky-rounded">bg-gradient-primary</div>`, 230),
      table(['Group', 'Classes'], [['Names', 'primary, accent, success, danger, warning, info, muted, body, surface, surface-2, white, black, transparent, current'], ['Text', 'sky-text-{name}'], ['Background', 'sky-bg-{name}, sky-bg-primary-10 / 20 / 50, sky-bg-gradient-primary, sky-bg-gradient-soft'], ['Border', 'sky-border-{name}, sky-border-line, sky-border-line-strong'], ['Fill', 'sky-fill-{name} (SVG)'], ['Opacity', 'sky-opacity-0, 10, 25, 50, 75, 90, 100']]),
    ]),
    U('sizing', 'Sizing utilities', 'Width, height, min/max and square sizes.', [
      demo(`<div class="sky-stack"><div class="sky-w-1-2 sky-p-2 sky-bg-soft sky-rounded">w-1-2</div><div class="sky-w-1-3 sky-p-2 sky-bg-soft sky-rounded">w-1-3</div><div class="sky-w-full sky-p-2 sky-bg-soft sky-rounded">w-full</div><div class="sky-size-12 sky-bg-primary sky-rounded"></div></div>`, 190),
      table(['Group', 'Classes'], [['Width', 'sky-w-0…96 (×0.25rem), sky-w-1-2, 1-3, 2-3, 1-4, 3-4, 1-5, sky-w-full, sky-w-auto, sky-w-screen, sky-w-fit, sky-w-min, sky-w-max'], ['Height', 'sky-h-0…96, sky-h-full, sky-h-screen, sky-h-dvh, sky-h-auto, sky-h-fit'], ['Square', 'sky-size-0…96'], ['Min / max', 'sky-min-w-0, sky-min-h-screen, sky-max-w-xs / sm / md / lg / xl … 7xl, sky-max-w-prose, sky-max-h-screen']]),
    ]),
    U('spacing', 'Spacing utilities', 'Margin, padding and gap on a 4px scale: 0, 1 (4px), 2 (8px), 3 (12px), 4 (16px), 5, 6 (24px), 8 (32px), 10, 12, 16.', [
      demo(`<div class="sky-bg-soft sky-rounded sky-p-4"><div class="sky-bg-primary sky-rounded sky-p-2 sky-mb-4">p-2 inside p-4 · mb-4</div><div class="sky-bg-primary sky-rounded sky-px-6 sky-py-2 sky-mx-auto sky-w-1-2 sky-center-text">mx-auto · px-6 · py-2</div></div>`, 160),
      table(['Pattern', 'Meaning'], [['sky-m-N / sky-p-N', 'All sides'], ['sky-mx-N / sky-px-N', 'Left and right'], ['sky-my-N / sky-py-N', 'Top and bottom'], ['sky-mt / mb / ms / me-N', 'One side (ms = start, me = end — RTL-safe)'], ['sky-m-auto, sky-mx-auto', 'Auto margin (centre)'], ['sky-gap-N, sky-gap-x-N, sky-gap-y-N', 'Gap']]),
    ]),
    U('type', 'Type utilities', 'Size, weight, alignment, line height, spacing, decoration and truncation.', [
      demo(`<p class="sky-text-2xl sky-fw-bold sky-tracking-tight">text-2xl · fw-bold · tracking-tight</p><p class="sky-text-muted sky-uppercase sky-tracking-widest sky-text-xs">uppercase · tracking-widest</p><p class="sky-line-clamp-2" style="max-width:320px">line-clamp-2 cuts long text after two lines and adds an ellipsis. Skyee keeps cards tidy even when the copy is long, so your design never breaks.</p><p class="sky-truncate" style="max-width:200px">truncate cuts one long line with an ellipsis</p>`, 220),
      table(['Group', 'Classes'], [['Size', 'sky-text-xs, sm, base, lg, xl, 2xl, 3xl, 4xl, 5xl, 6xl'], ['Weight', 'sky-fw-light, normal, medium, semibold, bold, extrabold, black'], ['Align', 'sky-text-left, center, right, justify, start, end, balance'], ['Line height', 'sky-leading-none, tight, snug, normal, relaxed, loose'], ['Tracking', 'sky-tracking-tighter … widest'], ['Family', 'sky-font-sans, sky-font-serif, sky-font-mono'], ['Style', 'sky-italic, sky-underline, sky-line-through, sky-no-underline, sky-uppercase, sky-lowercase, sky-capitalize'], ['Wrap', 'sky-nowrap, sky-whitespace-pre-wrap, sky-break-words, sky-truncate, sky-line-clamp-1…4'], ['Lists', 'sky-list-none, sky-list-disc, sky-list-decimal']]),
    ]),
    U('borders', 'Border utilities', 'Borders, radius, outline and rings.', [
      demo(`<div class="sky-row"><div class="sky-p-3 sky-border sky-rounded">border</div><div class="sky-p-3 sky-border-w-2 sky-border-primary sky-rounded-lg">border-w-2</div><div class="sky-p-3 sky-border sky-border-dashed sky-rounded-full">dashed</div><div class="sky-p-3 sky-ring-2 sky-rounded">ring-2</div></div>`, 120),
      table(['Group', 'Classes'], [['Width', 'sky-border, sky-border-0, sky-border-w-2 / 4 / 8, sky-border-t / b / l / r / x / y'], ['Style', 'sky-border-solid, dashed, dotted'], ['Radius', 'sky-rounded-none, sm, (default), lg, xl, 2xl, full, t, b'], ['Outline & ring', 'sky-outline, sky-outline-none, sky-ring-1, 2, 4'], ['Dividers', 'sky-divide-y, sky-divide-x']]),
    ]),
    U('interactions', 'Interaction utilities', 'Cursor, selection, pointer events, scroll snap, touch and hover/focus states.', [
      demo(`<div class="sky-row"><button class="sky-btn sky-outline sky-hover-lift">hover-lift</button><span class="sky-p-2 sky-bg-soft sky-rounded sky-cursor-pointer sky-hover-bg-soft sky-select-none">cursor-pointer · select-none</span><span class="sky-p-2 sky-border sky-rounded sky-active-scale sky-cursor-pointer">active-scale (press me)</span></div><div class="sky-snap-x sky-flex sky-gap-3 sky-mt-4" style="max-width:300px"><div class="sky-snap-start sky-shrink-0 sky-p-6 sky-bg-soft sky-rounded">1</div><div class="sky-snap-start sky-shrink-0 sky-p-6 sky-bg-soft sky-rounded">2</div><div class="sky-snap-start sky-shrink-0 sky-p-6 sky-bg-soft sky-rounded">3</div><div class="sky-snap-start sky-shrink-0 sky-p-6 sky-bg-soft sky-rounded">4</div></div>`, 190),
      table(['Group', 'Classes'], [['Cursor', 'sky-cursor-pointer, default, not-allowed, grab, wait, text, move, help'], ['Selection', 'sky-select-none, sky-select-all, sky-select-text'], ['Pointer', 'sky-pointer-events-none, sky-pointer-events-auto, sky-disabled'], ['Resize', 'sky-resize-none, sky-resize-y, sky-resize-x'], ['Scroll', 'sky-scroll-smooth, sky-snap-x, sky-snap-y, sky-snap-start, sky-snap-center'], ['Touch', 'sky-touch-none, sky-touch-pan-x, sky-touch-manipulation'], ['States', 'sky-hover-lift, sky-hover-bg-soft, sky-hover-text-primary, sky-hover-underline, sky-hover-scale, sky-hover-shadow, sky-focus-ring, sky-active-scale']]),
    ]),
    U('effects', 'Effect utilities', 'Shadows, blur, filters, blend modes, transitions, transforms and animation.', [
      demo(`<div class="sky-row"><div class="sky-p-4 sky-rounded sky-shadow-sm">shadow-sm</div><div class="sky-p-4 sky-rounded sky-shadow-md">shadow-md</div><div class="sky-p-4 sky-rounded sky-shadow-xl">shadow-xl</div></div><div class="sky-row sky-mt-6"><div class="sky-p-4 sky-bg-primary sky-rounded sky-transition sky-hover-scale">hover me</div><div class="sky-p-4 sky-bg-soft sky-rounded sky-rotate-45">rotate-45</div><div class="sky-p-4 sky-bg-soft sky-rounded sky-grayscale">grayscale</div><i class="sky-icon sky-icon-refresh sky-anim-spin" style="font-size:28px"></i></div>`, 230),
      table(['Group', 'Classes'], [['Shadow', 'sky-shadow-sm, md, (default), lg, xl, 2xl, inner, none'], ['Blur', 'sky-blur-sm / md / lg / xl, sky-backdrop-blur-sm / md / lg / xl'], ['Filters', 'sky-brightness-50…125, sky-grayscale, sky-invert, sky-sepia, sky-saturate-150'], ['Blend', 'sky-blend-multiply, screen, overlay'], ['Transition', 'sky-transition, -colors, -transform, -opacity, -none, sky-duration-75…1000, sky-ease-in / out / in-out / spring'], ['Transform', 'sky-scale-90…125, sky-rotate-45 / 90 / 180, sky--rotate-*, sky-translate-x / y-1'], ['Animation', 'sky-anim-fade, up, pop, float, pulse, spin, bounce'], ['Mask', 'sky-mask-fade-b']]),
    ]),
  ] },
];

/* the Components section is built from the component catalogue (src/lib/ui-kit.js) — see pages/SkyeeDocs.jsx */
export const flat = () => DOCS.flatMap((s) => s.pages.map((pg) => ({ ...pg, sec: s.id, secTitle: s.title })));
