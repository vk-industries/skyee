/* Download (install the app + get the files) and Project guide (what each file does). Deploy / domain / AdSense instructions for the owner live in DEPLOY-GUIDE.md, not on the public site. */
import { CFG } from '../config.js';
import { install, useCanInstall } from '../lib/install.jsx';
import Icon from '../components/Icon.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import { PageHead } from '../components/Bits.jsx';
import { uiBase } from './UI.jsx';

const Card = ({ ic, title, children }) => <div className="sp-card"><h3><Icon name={ic} />{title}</h3>{children}</div>;
const Callout = ({ children, warn }) => <div className={'callout' + (warn ? ' warn' : '')}><Icon name={warn ? 'alert-triangle' : 'info'} /><p>{children}</p></div>;

/* ───────── Download ───────── */
export function Download() {
  const can = useCanInstall(); const b = uiBase();
  return (
    <div>
      <PageHead title="Download Skyee">Install Skyee as an app, or download the files and use them offline. Everything is free and open source (MIT).</PageHead>
      <div className="sp-grid">
        <Card ic="download" title="Install the web app (PWA)">
          <p>Works offline, opens in its own window, on Windows, macOS, Linux, Android, iOS and ChromeOS. No app store needed.</p>
          <button className="btn btn-primary" type="button" onClick={install}><Icon name="download" />{can ? 'Install Skyee' : 'How to install'}</button>
          {!can ? <p><small>Skyee is already running as an installed app.</small></p> : null}
        </Card>
        <Card ic="file" title="CSS & JS files"><p>Save, then link them in your page.</p>
          <div className="row"><a className="btn" href="/ui/skyee.min.css" download>skyee.min.css</a><a className="btn" href="/ui/skyee.min.js" download>skyee.min.js</a><a className="btn" href="/ui/skyee.css" download>Readable CSS</a></div></Card>
        <Card ic="grid" title="Icons"><p>All 1100+ icons in one file.</p>
          <div className="row"><a className="btn" href="/dist/skyee-icons.min.css" download>skyee-icons.min.css</a><a className="btn" href="/dist/skyee-icons-sprite.svg" download>SVG sprite</a><a className="btn" href="/dist/icons.json" download>icons.json</a></div></Card>
        <Card ic="palette" title="Design tokens"><p>For Figma (Tokens Studio), Style Dictionary and design systems.</p><a className="btn" href="/ui/tokens.json" download>tokens.json</a></Card>
        <Card ic="sparkles" title="For AI tools"><p>Plain-text class list so ChatGPT, Claude and Cursor write correct Skyee code.</p><a className="btn" href="/llms.txt">llms.txt</a></Card>
      </div>
      <h2>Use from a CDN</h2>
      <CodeBlock lang="html" label="CDN code" code={`<link rel="stylesheet" href="${CFG.cdnBase}skyee-icons.min.css">\n<link rel="stylesheet" href="${b}skyee.min.css">\n<script src="${b}skyee.min.js" defer></script>`} />
      <h2>Use with npm</h2>
      <CodeBlock lang="bash" label="npm" code={`npm install ${CFG.uiNpm} ${CFG.npm}`} />
      <Callout>Works with React, Next.js, Vue, Nuxt, Svelte, Angular, Astro, WordPress, Webflow and plain HTML. See Docs → Getting started → Frameworks.</Callout>
    </div>
  );
}

/* ───────── Project guide for the community ───────── */
const FILES = [
  ['src/icons-data.js', 'THE ONLY place to add or edit icons. One line per icon.', 'Then run npm run icons.'],
  ['public/ui/skyee.css', 'The CSS library source: tokens, themes, base, layout, components.', 'Edit to change or add a component style. Do not edit the utilities block.'],
  ['scripts/gen-utilities.mjs', 'Generates all utility classes (layout, flex, colour, sizing…).', 'Add one line to add a utility.'],
  ['public/ui/skyee.js', 'The 5 KB script for modals, dropdowns, toasts, themes.', 'Add behaviour here.'],
  ['src/lib/ui-kit.js', 'Component catalogue: demos, templates, themes list.', 'Add one c(...) line to add a component to the site, SEO pages and llms.txt.'],
  ['src/lib/skyee-docs.js', 'Text docs pages (Getting started … Utilities).', 'Add a page object to a section.'],
  ['src/pages/', 'One file per page of the app (Home, Docs, Icons, Studio, Community…).', 'Edit the page you want to change.'],
  ['src/App.jsx', 'Navigation (NAV) and routes (ROUTES).', 'Add a new page here.'],
  ['src/config.js + .env', 'All site settings: name, domain, AdSense, links.', 'Change values in .env, never in code.'],
  ['scripts/build-icons.mjs', 'Builds icon CSS, sprite, JS, SVGs and one SEO page per icon.', 'Runs automatically before dev and build.'],
  ['scripts/build-ui.mjs', 'Minifies CSS/JS, writes tokens.json, SEO pages, llms.txt, ads.txt.', 'Runs automatically.'],
  ['public/sw.js, manifest.webmanifest', 'Offline support and install settings (PWA).', 'Bump the cache name when you release.'],
  ['public/assets/', 'Logo, favicons, PWA icons, social image.', 'Replace with the final brand files.'],
  ['tests/', 'Automated tests (unit, UI, example, browser).', 'Run npm test before every release.'],
];
export function Project() {
  return (
    <div>
      <PageHead title="Project guide for contributors">What every file does, and the exact steps for the most common changes.</PageHead>
      <h2>Common tasks</h2>
      <table className="t"><thead><tr><th>I want to…</th><th>Do this</th></tr></thead><tbody>
        <tr><td>Add an icon</td><td>Add one line in <code>src/icons-data.js</code> → <code>npm run icons</code> → <code>npm test</code></td></tr>
        <tr><td>Add a CSS component</td><td>Add styles in <code>public/ui/skyee.css</code> (layer sky.components) and a demo line in <code>src/lib/ui-kit.js</code></td></tr>
        <tr><td>Add a utility class</td><td>Add one line in <code>scripts/gen-utilities.mjs</code> → <code>npm run ui</code></td></tr>
        <tr><td>Add a docs page</td><td>Add a page in <code>src/lib/skyee-docs.js</code></td></tr>
        <tr><td>Add a theme</td><td>Add an entry to THEMES in <code>src/lib/ui-kit.js</code> and the rule in <code>skyee.css</code></td></tr>
        <tr><td>Change the site name, domain or ads</td><td>Edit <code>.env</code> → restart <code>npm run dev</code></td></tr>
        <tr><td>Release</td><td>Raise the version in package.json → <code>npm test</code> → <code>git push</code> (the host redeploys)</td></tr>
      </tbody></table>
      <h2>File map</h2>
      <div className="sd-table"><table className="t"><thead><tr><th>File</th><th>Purpose</th><th>How to change it</th></tr></thead><tbody>
        {FILES.map((f) => <tr key={f[0]}><td><code>{f[0]}</code></td><td>{f[1]}</td><td>{f[2]}</td></tr>)}
      </tbody></table></div>
      <h2>Rules that keep the library healthy</h2>
      <ul>
        <li>Use only Skyee icons in the Skyee site — no external icon libraries.</li>
        <li>No <code>!important</code> in components or utilities.</li>
        <li>Every new component needs a keyboard and screen-reader check.</li>
        <li>Keep the navy and white theme as the default look.</li>
        <li>Run <code>npm test</code> before every pull request.</li>
      </ul>
    </div>
  );
}
