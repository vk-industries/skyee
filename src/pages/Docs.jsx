import { useEffect, useState } from 'react';
import { CFG } from '../config.js';
import { SkyeeIcons } from '../lib/skyee-icons.js';
import { cdn, selfUrl } from '../lib/code.js';
import Icon from '../components/Icon.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import Tabs from '../components/Tabs.jsx';

const Sec = ({ id, title, ic, children }) => <section className="doc-sec" id={'doc-' + id}><h2><Icon name={ic} />{title}</h2>{children}</section>;
const Code = ({ c, lang }) => <CodeBlock code={c} lang={lang} label={lang + ' code'} />;
const Callout = ({ kind, children }) => <div className={'callout' + (kind ? ' ' + kind : '')}><Icon name={kind === 'warn' ? 'alert-triangle' : 'info'} /><p>{children}</p></div>;
const Table = ({ head, rows }) => (
  <table className="t"><thead><tr>{head.map((x) => <th key={x}>{x}</th>)}</tr></thead>
    <tbody>{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{i === 0 ? <code>{c}</code> : c}</td>)}</tr>)}</tbody></table>
);

function LiveDemo() {
  const [size, setSize] = useState(32); const [color, setColor] = useState('#051329');
  return (
    <div>
      <div className="demo-row">{['heart', 'star', 'bell', 'rocket', 'palette', 'zap'].map((n) => <i key={n} className={`sky-icon sky-icon-${n}`} style={{ fontSize: size + 'px', color }} />)}</div>
      <div className="grid c2">
        <div className="ctrl-row"><span>Font size</span><input type="range" min="12" max="72" value={size} aria-label="Font size" onChange={(e) => setSize(+e.target.value)} /></div>
        <div className="ctrl-row"><span>Colour</span><input type="color" value={color} aria-label="Colour" onChange={(e) => setColor(e.target.value)} /></div>
      </div>
      <Code lang="html" c={`<i class="sky-icon sky-icon-heart" style="font-size:${size}px; color:${color}"></i>\n\n/* or in your stylesheet */\n.my-icon { font-size: ${size}px; color: ${color}; }`} />
    </div>
  );
}

const TOC = [['start', 'Quick start'], ['cdn', 'CDN & hosting'], ['install', 'npm & self-host'], ['classes', 'Classes & styling'], ['component', 'Web component'], ['svg', 'SVG & sprite'], ['frameworks', 'Frameworks'], ['api', 'JS & JSON API'], ['studio', 'Your own icons'], ['themes', 'Theme & fonts'], ['a11y', 'Accessibility'], ['offline', 'Install & offline'], ['hosting', 'Hosting'], ['maintain', 'Add icons (maintainers)'], ['faq', 'FAQ'], ['changelog', 'Changelog']];
const FAQ = [['Is it really free?', 'Yes. The code and icons are MIT licensed — use them in personal and commercial projects.'], ['Do I need an API key?', 'No. Everything is static and public, so there is nothing to authenticate.'], ['Can I change the stroke width of the class-based icons?', 'The <i class="sky-icon"> version uses the standard 2 px stroke. Use inline SVG or <sky-icon stroke="1.5"> for other weights.'], ['Where are my custom icons stored?', 'In your browser (localStorage). Export them as a ZIP to back them up or move to another device.'], ['Can I send you an icon?', 'Yes. Finish it in the Studio and press “Send to Skyee team”.']];

export default function Docs({ route }) {
  const [on, setOn] = useState('start');
  const target = route.parts[0];
  const css = cdn('skyee-icons.min.css'), js = cdn('skyee-icons.min.js'), self = selfUrl('skyee-icons.min.css'), pkg = CFG.npm;
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const obs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setOn(e.target.id.replace('doc-', '')); }), { rootMargin: '-20% 0px -70% 0px' });
    document.querySelectorAll('.doc-sec').forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);
  useEffect(() => { const el = target && document.getElementById('doc-' + target); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }, [target]);

  return (
    <div>
      <div className="page-head"><h1>Documentation</h1><p>Everything to use Skyee in a website, an app or a design tool.</p></div>
      <div className="docs">
        <nav className="toc" aria-label="On this page">{TOC.map((t) => <a key={t[0]} href={'#/docs/' + t[0]} className={on === t[0] ? 'on' : ''}>{t[1]}</a>)}</nav>
        <div>
          <Sec id="start" title="Quick start" ic="rocket">
            <p>Add one stylesheet, then use the <code>sky-icon</code> class plus the icon name. That is all.</p>
            <Code lang="html" c={`<link rel="stylesheet" href="${css}">\n\n<i class="sky-icon sky-icon-home"></i>\n<i class="sky-icon sky-icon-search sky-icon-lg"></i>\n<i class="sky-icon sky-icon-loader sky-icon-spin"></i>`} />
            <Callout>Icons are drawn with CSS masks, so they take the colour of the surrounding text (currentColor) and scale with font-size.</Callout>
          </Sec>

          <Sec id="cdn" title="CDN & hosting links" ic="globe">
            <p>Use a public CDN, or host the files yourself — the project is plain static files.</p>
            <Table head={['File', 'Purpose']} rows={[['skyee-icons.min.css', 'Icon classes (.sky-icon, .sky-icon-home …). Recommended for most projects.'], ['skyee-icons.min.js', 'Web component <sky-icon> and the JavaScript API.'], ['skyee-icons-sprite.svg', 'SVG sprite for <use href="…#sky-icon-home">.'], ['icons.json', 'Machine-readable list: names, categories, tags, SVG markup.'], ['svg/NAME.svg', 'One standalone SVG file per icon.']]} />
            <h3>Public CDN (jsDelivr, after you publish the package)</h3>
            <Code lang="html" c={`<link rel="stylesheet" href="${css}">\n<script src="${js}"></script>`} />
            <h3>This site as your own CDN</h3>
            <p>Everything in the <code>dist/</code> folder is public. Once the site is hosted, this exact URL works from any other website:</p>
            <Code lang="html" c={`<link rel="stylesheet" href="${self}">`} />
            <Callout>For other websites to load your files, your host must serve dist/ with the header Access-Control-Allow-Origin: *. The included public/_headers (Cloudflare Pages, Netlify) and vercel.json (Vercel) do this.</Callout>
          </Sec>

          <Sec id="install" title="npm & self-hosting" ic="package">
            <Code lang="bash" c={`npm install ${pkg}\n\n# then, in your app entry file\nimport '${pkg}/dist/skyee-icons.min.css';`} />
            <p>No bundler? Copy the <code>dist/</code> folder next to your pages and link <code>dist/skyee-icons.min.css</code>.</p>
          </Sec>

          <Sec id="classes" title="Classes: size, colour, motion" ic="sliders">
            <Table head={['Class', 'Effect']} rows={[['.sky-icon', 'Base class. Required. Size = 1em, colour = currentColor.'], ['.sky-icon-xs … .sky-icon-3xl', 'Relative sizes (0.75em … 4em).'], ['.sky-icon-16 .sky-icon-20 .sky-icon-24 .sky-icon-32 .sky-icon-48 .sky-icon-64', 'Fixed pixel sizes.'], ['.sky-icon-spin / .sky-icon-pulse', 'Loading animations (respect reduced-motion).'], ['.sky-icon-rotate-90/180/270', 'Rotate.'], ['.sky-icon-flip-x / .sky-icon-flip-y', 'Mirror.'], ['--sky-icon-size', 'CSS variable: set any size, e.g. style="--sky-icon-size:28px".']]} />
            <h3>Change colour and font size directly</h3>
            <p>Because icons follow normal text styles, set <code>color</code> and <code>font-size</code> on the icon or on any parent. Try it:</p>
            <LiveDemo />
          </Sec>

          <Sec id="component" title="Web component" ic="layers">
            <p>Works in every framework. It renders inline SVG, so <code>stroke</code> (line thickness) is adjustable too.</p>
            <Code lang="html" c={`<script src="${js}"></script>\n\n<sky-icon name="rocket" size="32" stroke="1.5" color="#051329" label="Launch"></sky-icon>`} />
            <Table head={['Attribute', 'Meaning']} rows={[['name', 'Icon name (required).'], ['size', 'Pixels or any CSS length. Default 1em.'], ['stroke', 'Line width, 0.5 – 3. Default 2.'], ['color', 'Any CSS colour. Default currentColor.'], ['label', 'Accessible name. Without it the icon is hidden from screen readers.']]} />
          </Sec>

          <Sec id="svg" title="Inline SVG, sprite and files" ic="file-code">
            <h3>Inline SVG (full CSS control)</h3>
            <Code lang="html" c={'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"\n     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\n  <path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>\n</svg>'} />
            <h3>SVG sprite</h3>
            <Code lang="html" c={'<svg class="sky-icon-svg"><use href="dist/skyee-icons-sprite.svg#sky-icon-home"></use></svg>'} />
            <h3>Single files</h3>
            <Code lang="html" c={'<img src="dist/svg/home.svg" width="24" height="24" alt="Home">'} />
            <Callout>An &lt;img&gt; cannot inherit text colour. Use the class, inline SVG or the sprite when you need to recolour with CSS.</Callout>
          </Sec>

          <Sec id="frameworks" title="Frameworks" ic="code">
            <Tabs items={[
              { label: 'React / Next.js', content: <Code lang="jsx" c={`import '${pkg}/dist/skyee-icons.min.css';\n\nexport const Icon = ({ name, size = 24, ...rest }) => (\n  <i className={\`sky-icon sky-icon-\${name}\`} style={{ fontSize: size }} aria-hidden="true" {...rest} />\n);\n\n// <Icon name="home" size={28} style={{ color: 'tomato' }} />`} /> },
              { label: 'Vue / Nuxt', content: <Code lang="vue" c={`<script setup>\nimport '${pkg}/dist/skyee-icons.min.css';\ndefineProps({ name: String, size: { type: Number, default: 24 } });\n</script>\n\n<template>\n  <i :class="['sky-icon', 'sky-icon-' + name]" :style="{ fontSize: size + 'px' }" aria-hidden="true"></i>\n</template>`} /> },
              { label: 'Angular', content: <Code lang="ts" c={`// angular.json → projects → architect → build → options\n"styles": ["node_modules/${pkg}/dist/skyee-icons.min.css", "src/styles.css"]\n\n<!-- component template -->\n<i class="sky-icon sky-icon-home" aria-hidden="true"></i>`} /> },
              { label: 'Svelte / SvelteKit', content: <Code lang="svelte" c={`<script>\n  import '${pkg}/dist/skyee-icons.min.css';\n  export let name; export let size = 24;\n</script>\n\n<i class="sky-icon sky-icon-{name}" style="font-size:{size}px" aria-hidden="true"></i>`} /> },
              { label: 'WordPress / plain HTML', content: <Code lang="html" c={`<!-- functions.php -->\nwp_enqueue_style( 'sky-icon', '${css}' );\n\n<!-- anywhere in content or templates -->\n<i class="sky-icon sky-icon-mail"></i>`} /> },
            ]} />
          </Sec>

          <Sec id="api" title="JavaScript & static JSON API" ic="terminal">
            <p>Read the whole icon set from code. Everything is public and static — no key or secret is needed, so it works anywhere, offline and without rate limits.</p>
            <Code lang="html" c={`<script src="${js}"></script>\n<script>\n  SkyeeIcons.list();                 // [{ name, category, tags, markup }, …]\n  SkyeeIcons.has('home');            // true\n  SkyeeIcons.get('home');            // inner SVG markup\n  SkyeeIcons.svg('home', { size: 32, stroke: 1.5, color: 'tomato' });  // full <svg> string\n  SkyeeIcons.register('my-logo', '<path d="M4 4h16v16H4z"/>');       // add your own at runtime\n</script>`} />
            <h3>ES module</h3>
            <Code lang="js" c={`import SkyeeIcons from '${pkg}/dist/skyee-icons.esm.js';\ndocument.body.innerHTML = SkyeeIcons.svg('rocket', { size: 48 });`} />
            <h3>Static JSON endpoints</h3>
            <Code lang="js" c={`// icon list with categories and tags\nfetch('${selfUrl('icons.json')}').then(r => r.json()).then(d => console.log(d.count, d.icons));\n\n// one SVG file\nfetch('${selfUrl('svg/home.svg')}').then(r => r.text());`} />
          </Sec>

          <Sec id="studio" title="Create your own icons" ic="bezier">
            <p>Open the <a href="#/studio">Creation Studio</a> to draw icons with rulers, guides, snapping, alignment, auto layout and groups. Press <b>Save to My icons</b> and the icon works immediately:</p>
            <Code lang="html" c={'<i class="sky-icon sky-icon-my-icon"></i>'} />
            <p>My icons live in your browser. Use <b>Export mine</b> in the library to get a ZIP with SVG files, CSS, a sprite and a JSON you can re-import on another device.</p>
            <h3>Duotone and opacity</h3>
            <p>In the Studio, mark a shape as <b>Secondary colour</b> or lower its opacity. With inline SVG or &lt;sky-icon&gt; you can then style it:</p>
            <Code lang="css" c={'.my-icon { color: #111; --sky-icon-secondary: #051329; }'} />
            <Callout>The class-based &lt;i&gt; version uses a single colour (CSS mask), so secondary colours and per-shape opacity appear only with inline SVG, the sprite or &lt;sky-icon&gt;.</Callout>
          </Sec>

          <Sec id="themes" title="Colour theme & fonts" ic="palette">
            <p>The app uses the V K INDUSTRIES palette — deep navy <code>#051329</code>, ink <code>#000000</code> on a white background — so it always matches the logo. Use the palette button in the top bar to switch light / dark / auto and the font.</p>
            <Code lang="css" c={':root {\n  --font-sans: Inter, "Segoe UI", system-ui, -apple-system, Roboto, "Noto Sans", "Noto Sans Malayalam", sans-serif;\n  --font-mono: ui-monospace, "JetBrains Mono", Menlo, Consolas, monospace;\n}'} />
            <p>No web fonts are downloaded, so the app is fast, private and works offline. Icons always match whichever font size and colour surrounds them.</p>
          </Sec>

          <Sec id="a11y" title="Accessibility" ic="eye">
            <p>Decorative icons next to text should be hidden from screen readers. Icon-only buttons need a label.</p>
            <Code lang="html" c={'<button><i class="sky-icon sky-icon-save" aria-hidden="true"></i> Save</button>\n\n<button aria-label="Close"><i class="sky-icon sky-icon-x" aria-hidden="true"></i></button>'} />
          </Sec>

          <Sec id="offline" title="Install & offline" ic="download">
            <p>Skyee is a Progressive Web App. Use <b>Install app</b> in the sidebar (or your browser menu) to add it to your phone, tablet or computer. After the first visit it works without internet.</p>
          </Sec>

          <Sec id="hosting" title="Host it (no backend)" ic="server">
            <p>This is a React + Vite app. Build it once, then upload the <code>build/</code> folder to any static host: Cloudflare Pages (recommended), Netlify, GitHub Pages, S3 or nginx. There is no server code and no database.</p>
            <Code lang="bash" c={'npm install\nnpm run dev      # develop at http://localhost:5173\nnpm run build    # production files → build/\nnpm run preview  # test the production build'} />
            <Callout>Service worker and install need https (or localhost). Cloudflare Pages and Netlify give you https automatically.</Callout>
          </Sec>

          <Sec id="maintain" title="Add icons to the library (maintainers)" ic="plus">
            <p>There is <b>one single place</b> for icons: <code>src/icons-data.js</code>. One line per icon. Everything else (CSS, sprite, JSON, SVG files, the app, SEO pages) is generated from it. You never edit anything inside <code>public/dist</code>.</p>
            <Code lang="bash" c={'# A) add one icon from an SVG file (e.g. one a user emailed you)\nnode scripts/add-icon.mjs submissions/rocket-launch.svg --category life --tags "launch startup"\n\n# B) add many at once (name comes from the file name or data-sky-name)\nnode scripts/add-icon.mjs submissions/*.svg\n\n# C) regenerate everything and run the app\nnpm run dev'} />
            <p>Or edit the file by hand — one line: <code>{"'name|category|tags|<path d=\"…\"/>',"}</code>. Saving the file is enough: <code>npm run dev</code> / <code>npm run build</code> regenerate the library automatically.</p>
          </Sec>

          <Sec id="faq" title="FAQ" ic="help-circle">
            {FAQ.map((q) => <details className="faq" key={q[0]}><summary>{q[0]}<Icon name="chevron-down" /></summary><div className="a">{q[1]}</div></details>)}
          </Sec>

          <Sec id="changelog" title="Changelog & license" ic="bookmark">
            <p><b>v{CFG.version}</b> — first release: {SkyeeIcons.list().filter((i) => !i.custom).length} icons, Creation Studio, installable offline app, CDN files, web component, JSON API.</p>
            <p>MIT License · © {new Date().getFullYear()} {CFG.company}</p>
          </Sec>
        </div>
      </div>
    </div>
  );
}
