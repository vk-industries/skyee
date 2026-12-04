/* Generates the Skyee utility classes (layout, flex & grid, colour, sizing, spacing, type, borders, interactions, effects, helpers)
   and writes them into public/ui/skyee.css between the markers  /* @utilities:start *​/ … /* @utilities:end *​/.
   Run automatically by build-ui.mjs. To add a utility: add one line below — never edit the generated block by hand. */
import { readFileSync, writeFileSync } from 'node:fs';
import { PALETTE, FONTS, TYPES } from '../src/lib/skyee-design.js';

const L = [];
const add = (sel, decl) => L.push(`  .sky-${sel} { ${decl} }`);
const each = (arr, f) => arr.forEach(f);

/* ── LAYOUT ── */
each(['block', 'inline-block', 'inline', 'flex', 'inline-flex', 'grid', 'inline-grid', 'contents', 'table'], (v) => add(v, `display: ${v};`));
add('d-none', 'display: none;');
each(['static', 'relative', 'absolute', 'fixed', 'sticky'], (v) => add(v, `position: ${v};`));
add('inset-0', 'inset: 0;'); add('top-0', 'top: 0;'); add('right-0', 'right: 0;'); add('bottom-0', 'bottom: 0;'); add('left-0', 'left: 0;');
each([0, 10, 20, 30, 40, 50, 100], (z) => add(`z-${z}`, `z-index: ${z};`));
each(['auto', 'hidden', 'scroll', 'visible'], (v) => { add(`overflow-${v}`, `overflow: ${v};`); add(`overflow-x-${v}`, `overflow-x: ${v};`); add(`overflow-y-${v}`, `overflow-y: ${v};`); });
add('float-left', 'float: left;'); add('float-right', 'float: right;'); add('float-none', 'float: none;'); add('clearfix::after', 'content: ""; display: table; clear: both;');
add('visible', 'visibility: visible;'); add('invisible', 'visibility: hidden;');
each([2, 3, 4], (n) => add(`columns-${n}`, `columns: ${n}; column-gap: var(--sky-gap, 20px);`));
add('aspect-4-3', 'aspect-ratio: 4 / 3;'); add('aspect-3-2', 'aspect-ratio: 3 / 2;'); add('aspect-16-9', 'aspect-ratio: 16 / 9;'); add('aspect-21-9', 'aspect-ratio: 21 / 9;');
each(['contain', 'cover', 'fill', 'none', 'scale-down'], (v) => add(`object-${v}`, `object-fit: ${v};`));
each(['center', 'top', 'bottom', 'left', 'right'], (v) => add(`object-${v}`, `object-position: ${v};`));
add('m-auto', 'margin: auto;'); add('mx-auto', 'margin-inline: auto;'); add('my-auto', 'margin-block: auto;'); add('ms-auto', 'margin-inline-start: auto;'); add('me-auto', 'margin-inline-end: auto;');

/* ── FLEX & GRID ── */
add('flex-row', 'flex-direction: row;'); add('flex-row-reverse', 'flex-direction: row-reverse;'); add('flex-col-reverse', 'flex-direction: column-reverse;');
add('flex-nowrap', 'flex-wrap: nowrap;'); add('flex-wrap-reverse', 'flex-wrap: wrap-reverse;');
add('flex-auto', 'flex: 1 1 auto;'); add('flex-none', 'flex: none;'); add('grow-0', 'flex-grow: 0;'); add('shrink', 'flex-shrink: 1;');
each([['start', 'flex-start'], ['around', 'space-around'], ['evenly', 'space-evenly'], ['stretch', 'stretch']], ([k, v]) => add(`justify-${k}`, `justify-content: ${v};`));
each([['stretch', 'stretch'], ['baseline', 'baseline']], ([k, v]) => add(`items-${k}`, `align-items: ${v};`));
each([['start', 'flex-start'], ['center', 'center'], ['end', 'flex-end'], ['between', 'space-between'], ['around', 'space-around']], ([k, v]) => add(`content-${k}`, `align-content: ${v};`));
each([['auto', 'auto'], ['start', 'flex-start'], ['center', 'center'], ['end', 'flex-end'], ['stretch', 'stretch']], ([k, v]) => add(`self-${k}`, `align-self: ${v};`));
add('place-center', 'display: grid; place-items: center;');
each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], (n) => { add(`grid-cols-${n}`, `display: grid; grid-template-columns: repeat(${n}, minmax(0, 1fr));`); add(`col-span-${n}`, `grid-column: span ${n} / span ${n};`); });
add('col-span-full', 'grid-column: 1 / -1;');
each([1, 2, 3, 4, 5, 6], (n) => { add(`grid-rows-${n}`, `grid-template-rows: repeat(${n}, minmax(0, 1fr));`); add(`row-span-${n}`, `grid-row: span ${n} / span ${n};`); });
add('grid-flow-col', 'grid-auto-flow: column;'); add('grid-flow-dense', 'grid-auto-flow: dense;');
each([0, 1, 2, 3, 4, 5], (n) => add(`order-${n}`, `order: ${n};`)); add('order-first', 'order: -9999;'); add('order-last', 'order: 9999;');
each([[0, 0], [1, 4], [2, 8], [3, 12], [4, 16], [5, 20], [6, 24], [8, 32], [10, 40], [12, 48]], ([k, px]) => { add(`gap-x-${k}`, `column-gap: ${px}px;`); add(`gap-y-${k}`, `row-gap: ${px}px;`); });

/* ── COLOUR (follows the active theme) ── */
const C = { primary: 'var(--sky-primary)', accent: 'var(--sky-accent)', success: 'var(--sky-success)', danger: 'var(--sky-danger)', warning: 'var(--sky-warning)', info: 'var(--sky-info)', muted: 'var(--sky-muted)', body: 'var(--sky-text)', surface: 'var(--sky-surface)', 'surface-2': 'var(--sky-surface-2)', white: '#fff', black: '#000', transparent: 'transparent', current: 'currentColor' };
each(Object.entries(C), ([k, v]) => { add(`text-${k}`, `color: ${v};`); add(`bg-${k}`, `background-color: ${v};`); add(`border-${k}`, `border-color: ${v};`); add(`fill-${k}`, `fill: ${v};`); });
add('border-line', 'border-color: var(--sky-line);'); add('border-line-strong', 'border-color: var(--sky-line-strong);');
each([0, 10, 25, 50, 75, 90, 100], (n) => add(`opacity-${n}`, `opacity: ${n / 100};`));
each([10, 20, 50], (n) => { add(`bg-primary-${n}`, `background-color: color-mix(in srgb, var(--sky-primary) ${n}%, transparent);`); });
add('bg-none', 'background-image: none;'); add('bg-cover', 'background-size: cover; background-position: center;'); add('bg-contain', 'background-size: contain; background-repeat: no-repeat; background-position: center;');
add('bg-gradient-primary', 'background-image: linear-gradient(135deg, var(--sky-primary), var(--sky-accent)); color: var(--sky-primary-ink);');
add('bg-gradient-soft', 'background-image: linear-gradient(180deg, var(--sky-surface-2), var(--sky-bg));');

/* ── SIZING ── */
const SZ = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 20, 24, 32, 40, 48, 56, 64, 72, 80, 96];
each(SZ, (n) => { const r = `${n * 0.25}rem`; add(`w-${n}`, `width: ${r};`); add(`h-${n}`, `height: ${r};`); add(`size-${n}`, `width: ${r}; height: ${r};`); });
each([['1-2', '50%'], ['1-3', '33.3333%'], ['2-3', '66.6667%'], ['1-4', '25%'], ['3-4', '75%'], ['1-5', '20%'], ['auto', 'auto'], ['screen', '100vw'], ['fit', 'fit-content'], ['min', 'min-content'], ['max', 'max-content']], ([k, v]) => add(`w-${k}`, `width: ${v};`));
each([['auto', 'auto'], ['screen', '100vh'], ['dvh', '100dvh'], ['fit', 'fit-content'], ['1-2', '50%']], ([k, v]) => add(`h-${k}`, `height: ${v};`));
add('min-w-0', 'min-width: 0;'); add('min-w-full', 'min-width: 100%;'); add('min-h-0', 'min-height: 0;'); add('min-h-full', 'min-height: 100%;'); add('max-h-full', 'max-height: 100%;'); add('max-h-screen', 'max-height: 100vh;');
each([['xs', 20], ['lg', 32], ['xl', 36], ['2xl', 42], ['3xl', 48], ['4xl', 56], ['5xl', 64], ['6xl', 72], ['7xl', 80]], ([k, r]) => add(`max-w-${k}`, `max-width: ${r}rem;`));
add('max-w-full', 'max-width: 100%;'); add('max-w-none', 'max-width: none;'); add('max-w-prose', 'max-width: 65ch;');

/* ── TYPE ── */
add('text-5xl', 'font-size: clamp(2.6rem, 6vw, 3.5rem); line-height: 1.05;'); add('text-6xl', 'font-size: clamp(3rem, 8vw, 4.5rem); line-height: 1;');
add('text-center', 'text-align: center;'); add('text-left', 'text-align: left;'); add('text-right', 'text-align: right;'); add('text-justify', 'text-align: justify;'); add('text-balance', 'text-wrap: balance;'); add('text-pretty', 'text-wrap: pretty;');
each([['none', 1], ['tight', 1.2], ['snug', 1.375], ['normal', 1.55], ['relaxed', 1.7], ['loose', 2]], ([k, v]) => add(`leading-${k}`, `line-height: ${v};`));
each([['tighter', '-0.04em'], ['tight', '-0.02em'], ['normal', '0'], ['wide', '0.03em'], ['wider', '0.06em'], ['widest', '0.14em']], ([k, v]) => add(`tracking-${k}`, `letter-spacing: ${v};`));
add('font-sans', 'font-family: var(--sky-font, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif);'); add('font-serif', 'font-family: ui-serif, Georgia, "Times New Roman", serif;'); add('font-mono', 'font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;');
add('fw-light', 'font-weight: 300;'); add('fw-extrabold', 'font-weight: 800;');
add('italic', 'font-style: italic;'); add('not-italic', 'font-style: normal;'); add('underline', 'text-decoration: underline; text-underline-offset: 3px;'); add('line-through', 'text-decoration: line-through;'); add('no-underline', 'text-decoration: none;');
add('capitalize', 'text-transform: capitalize;'); add('lowercase', 'text-transform: lowercase;'); add('normal-case', 'text-transform: none;');
add('whitespace-normal', 'white-space: normal;'); add('whitespace-pre', 'white-space: pre;'); add('whitespace-pre-wrap', 'white-space: pre-wrap;'); add('break-words', 'overflow-wrap: anywhere;'); add('break-all', 'word-break: break-all;');
each([1, 2, 3, 4], (n) => add(`line-clamp-${n}`, `display: -webkit-box; -webkit-line-clamp: ${n}; -webkit-box-orient: vertical; overflow: hidden;`));
add('list-none', 'list-style: none; padding: 0;'); add('list-disc', 'list-style: disc; padding-inline-start: 1.25em;'); add('list-decimal', 'list-style: decimal; padding-inline-start: 1.5em;');
add('align-middle', 'vertical-align: middle;'); add('align-top', 'vertical-align: top;'); add('align-baseline', 'vertical-align: baseline;');
add('tabular', 'font-variant-numeric: tabular-nums;'); add('antialiased', '-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;');

/* ── BORDERS & RADIUS ── */
each([0, 2, 4, 8], (n) => { add(`border-w-${n}`, `border-width: ${n}px; border-style: solid; border-color: var(--sky-line);`); });
add('border-0', 'border: 0;'); add('border-l', 'border-left: 1px solid var(--sky-line);'); add('border-r', 'border-right: 1px solid var(--sky-line);'); add('border-x', 'border-inline: 1px solid var(--sky-line);'); add('border-y', 'border-block: 1px solid var(--sky-line);');
add('border-dashed', 'border-style: dashed;'); add('border-dotted', 'border-style: dotted;'); add('border-solid', 'border-style: solid;');
add('rounded-none', 'border-radius: 0;'); add('rounded-xl', 'border-radius: 28px;'); add('rounded-2xl', 'border-radius: 36px;');
add('rounded-t', 'border-start-start-radius: var(--sky-radius); border-start-end-radius: var(--sky-radius);'); add('rounded-b', 'border-end-start-radius: var(--sky-radius); border-end-end-radius: var(--sky-radius);');
add('outline-none', 'outline: 0;'); add('outline', 'outline: 2px solid var(--sky-primary); outline-offset: 2px;');
each([1, 2, 4], (n) => add(`ring-${n}`, `box-shadow: 0 0 0 ${n}px color-mix(in srgb, var(--sky-primary) 55%, transparent);`));
add('divide-y > * + *', 'border-top: 1px solid var(--sky-line);'); add('divide-x > * + *', 'border-inline-start: 1px solid var(--sky-line);');

/* ── INTERACTIONS ── */
each(['pointer', 'default', 'not-allowed', 'grab', 'grabbing', 'wait', 'text', 'move', 'help', 'zoom-in'], (v) => add(`cursor-${v}`, `cursor: ${v};`));
add('select-none', 'user-select: none;'); add('select-all', 'user-select: all;'); add('select-text', 'user-select: text;');
add('pointer-events-none', 'pointer-events: none;'); add('pointer-events-auto', 'pointer-events: auto;');
add('resize-none', 'resize: none;'); add('resize-y', 'resize: vertical;'); add('resize-x', 'resize: horizontal;'); add('resize', 'resize: both;');
add('scroll-smooth', 'scroll-behavior: smooth;'); add('snap-x', 'scroll-snap-type: x mandatory; overflow-x: auto;'); add('snap-y', 'scroll-snap-type: y mandatory; overflow-y: auto;'); add('snap-start', 'scroll-snap-align: start;'); add('snap-center', 'scroll-snap-align: center;');
add('touch-none', 'touch-action: none;'); add('touch-pan-x', 'touch-action: pan-x;'); add('touch-pan-y', 'touch-action: pan-y;'); add('touch-manipulation', 'touch-action: manipulation;');
add('appearance-none', 'appearance: none; -webkit-appearance: none;'); add('accent-primary', 'accent-color: var(--sky-primary);');
add('hover-bg-soft:hover', 'background: var(--sky-surface-2);'); add('hover-text-primary:hover', 'color: var(--sky-primary);'); add('hover-underline:hover', 'text-decoration: underline;'); add('hover-opacity:hover', 'opacity: .8;');
add('hover-scale:hover', 'transform: scale(1.04);'); add('hover-shadow:hover', 'box-shadow: var(--sky-shadow);'); add('hover-border-primary:hover', 'border-color: var(--sky-primary);');
add('focus-ring:focus-visible', 'outline: 2px solid var(--sky-primary); outline-offset: 2px;'); add('active-scale:active', 'transform: scale(.97);');
add('disabled', 'opacity: .5; pointer-events: none;');

/* ── EFFECTS ── */
add('shadow-sm', 'box-shadow: 0 1px 2px rgb(5 19 41 / .08);'); add('shadow-md', 'box-shadow: 0 6px 16px rgb(5 19 41 / .12);'); add('shadow-xl', 'box-shadow: 0 24px 56px rgb(5 19 41 / .22);'); add('shadow-2xl', 'box-shadow: 0 36px 90px rgb(5 19 41 / .3);'); add('shadow-inner', 'box-shadow: inset 0 2px 6px rgb(5 19 41 / .12);');
each([['sm', 4], ['md', 8], ['lg', 16], ['xl', 28]], ([k, n]) => { add(`blur-${k}`, `filter: blur(${n}px);`); add(`backdrop-blur-${k}`, `backdrop-filter: blur(${n}px); -webkit-backdrop-filter: blur(${n}px);`); });
each([50, 75, 90, 110, 125], (n) => add(`brightness-${n}`, `filter: brightness(${n / 100});`));
add('grayscale', 'filter: grayscale(1);'); add('invert', 'filter: invert(1);'); add('sepia', 'filter: sepia(1);'); add('saturate-150', 'filter: saturate(1.5);');
add('blend-multiply', 'mix-blend-mode: multiply;'); add('blend-screen', 'mix-blend-mode: screen;'); add('blend-overlay', 'mix-blend-mode: overlay;');
add('transition', 'transition: all .2s ease;'); add('transition-colors', 'transition: color .2s ease, background-color .2s ease, border-color .2s ease;'); add('transition-transform', 'transition: transform .25s ease;'); add('transition-opacity', 'transition: opacity .25s ease;'); add('transition-none', 'transition: none;');
each([75, 150, 200, 300, 500, 700, 1000], (n) => add(`duration-${n}`, `transition-duration: ${n}ms;`));
add('ease-in', 'transition-timing-function: ease-in;'); add('ease-out', 'transition-timing-function: ease-out;'); add('ease-in-out', 'transition-timing-function: ease-in-out;'); add('ease-spring', 'transition-timing-function: cubic-bezier(.34, 1.56, .64, 1);');
each([90, 95, 105, 110, 125], (n) => add(`scale-${n}`, `transform: scale(${n / 100});`));
each([[45, '45deg'], [90, '90deg'], [180, '180deg']], ([k, v]) => { add(`rotate-${k}`, `transform: rotate(${v});`); add(`-rotate-${k}`, `transform: rotate(-${v});`); });
add('translate-y-1', 'transform: translateY(4px);'); add('-translate-y-1', 'transform: translateY(-4px);'); add('translate-x-1', 'transform: translateX(4px);'); add('-translate-x-1', 'transform: translateX(-4px);');
add('anim-spin', 'animation: sky-spin 1s linear infinite;'); add('anim-bounce', 'animation: sky-bounce 1s ease infinite;');
add('mask-fade-b', 'mask-image: linear-gradient(#000 60%, transparent); -webkit-mask-image: linear-gradient(#000 60%, transparent);');


/* ── PALETTE (23 hues × 10 shades) ── text-{hue}-{shade}, bg-{hue}-{shade}, border-{hue}-{shade}; variables --sky-{hue}-{shade} ── */
const PAL_VARS = [];
for (const { name, shades } of PALETTE) for (const { shade, hex } of shades) { PAL_VARS.push(`--sky-${name}-${shade}: ${hex};`); add(`text-${name}-${shade}`, `color: var(--sky-${name}-${shade});`); add(`bg-${name}-${shade}`, `background-color: var(--sky-${name}-${shade});`); add(`border-${name}-${shade}`, `border-color: var(--sky-${name}-${shade});`); }
/* ── FONT STACKS & TYPOGRAPHY PRESETS ── font-{name}, type-{name} ── */
for (const [k, v] of FONTS) add(`font-${k}`, `font-family: ${v};`);
for (const [k, css] of TYPES) add(`type-${k}`, css);

/* ── HELPERS ── */
add('stretched-link::after', 'content: ""; position: absolute; inset: 0; z-index: 1;');
add('vr', 'width: 1px; align-self: stretch; background: var(--sky-line);'); add('ratio-1', 'aspect-ratio: 1;');
add('icon-link', 'display: inline-flex; align-items: center; gap: .4em; text-decoration: none; color: inherit;');
add('visually-hidden', 'position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;');
add('full-bleed', 'width: 100vw; margin-inline: calc(50% - 50vw);');
add('safe-bottom', 'padding-bottom: env(safe-area-inset-bottom);'); add('safe-top', 'padding-top: env(safe-area-inset-top);');

/* ── CONTENT: reading text, images, figures, quotes ── */
const CONTENT = `
  .sky-prose { max-width: 65ch; line-height: 1.7; } .sky-prose > * + * { margin-top: 1em; } .sky-prose h2 { margin-top: 1.8em; } .sky-prose h3 { margin-top: 1.4em; } .sky-prose a { color: var(--sky-primary); text-underline-offset: 3px; } .sky-prose ul, .sky-prose ol { padding-inline-start: 1.4em; } .sky-prose code { font-family: ui-monospace, Menlo, Consolas, monospace; background: var(--sky-surface-2); padding: .1em .35em; border-radius: 6px; font-size: .9em; } .sky-prose img { max-width: 100%; height: auto; border-radius: var(--sky-radius); }
  .sky-img-fluid { max-width: 100%; height: auto; display: block; } .sky-img-thumb { padding: 4px; border: 1px solid var(--sky-line); border-radius: var(--sky-radius-sm); background: var(--sky-surface); max-width: 100%; height: auto; } .sky-img-round { border-radius: 50%; aspect-ratio: 1; object-fit: cover; }
  .sky-figure { margin: 0; } .sky-figure figcaption { margin-top: 8px; font-size: .875rem; color: var(--sky-muted); }
  .sky-quote { margin: 0; padding: 4px 0 4px 18px; border-inline-start: 4px solid var(--sky-primary); font-size: 1.125rem; } .sky-quote cite { display: block; margin-top: 8px; font-size: .875rem; color: var(--sky-muted); font-style: normal; }
  .sky-dropcap::first-letter { float: left; font-size: 3.4em; line-height: .85; font-weight: 800; padding-inline-end: .12em; color: var(--sky-primary); }`;
const FORMS = `
  .sky-form-grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); }
  .sky-input-sm { padding: 6px 10px; font-size: .875rem; } .sky-input-lg { padding: 14px 16px; font-size: 1.125rem; }
  .sky-valid { border-color: var(--sky-success); } .sky-invalid { border-color: var(--sky-danger); }
  .sky-valid-msg { color: var(--sky-success); font-size: .8125rem; } .sky-invalid-msg { color: var(--sky-danger); font-size: .8125rem; }
  .sky-required::after { content: " *"; color: var(--sky-danger); }
  .sky-input-icon { position: relative; } .sky-input-icon > .sky-input { padding-inline-start: 38px; } .sky-input-icon > i, .sky-input-icon > svg { position: absolute; inset-inline-start: 12px; top: 50%; transform: translateY(-50%); pointer-events: none; color: var(--sky-muted); }
  .sky-fieldset { border: 1px solid var(--sky-line); border-radius: var(--sky-radius); padding: 16px; } .sky-fieldset > legend { padding-inline: 8px; font-weight: 600; }`;
const KF = `
  @keyframes sky-spin { to { transform: rotate(360deg); } } @keyframes sky-bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-25%); } }
  @media print { .sky-print-hide { display: none; } } @media (prefers-reduced-motion: reduce) { .sky-anim-spin, .sky-anim-bounce { animation: none; } }`;

/* responsive variants — mobile-first (min-width): sm- ≥ 640px, md- ≥ 960px, lg- ≥ 1200px */
const BP = { sm: 640, md: 960, lg: 1200 };
const RV = [['flex-row', 'flex-direction: row;'], ['flex-col', 'flex-direction: column;'], ['block', 'display: block;'], ['flex', 'display: flex;'], ['grid', 'display: grid;'], ['d-none', 'display: none;'], ['text-center', 'text-align: center;'], ['text-left', 'text-align: left;'], ['w-1-2', 'width: 50%;'], ['w-1-3', 'width: 33.3333%;'], ['w-full', 'width: 100%;'], ['justify-between', 'justify-content: space-between;'], ['items-center', 'align-items: center;']];
for (const n of [1, 2, 3, 4, 6]) RV.push([`grid-cols-${n}`, `display: grid; grid-template-columns: repeat(${n}, minmax(0, 1fr));`]);
const R = Object.entries(BP).map(([k, px]) => `  @media (min-width: ${px}px) {\n${RV.map(([n, d]) => `    .sky-${k}-${n} { ${d} }`).join('\n')}\n  }`);
const Rsm = [];

export const UTILITY_COUNT = L.length + RV.length * 3;
export { PAL_VARS };
export function genUtilities(cssPath) {
  const block = `/* @utilities:start — generated by scripts/gen-utilities.mjs, do not edit by hand */\n@layer sky.tokens { :root {\n  ${PAL_VARS.join(' ')}\n} }\n@layer sky.utilities {\n${L.join('\n')}\n${CONTENT}\n${FORMS}\n${KF}\n${R.join('\n')}\n}\n/* @utilities:end */`;
  let css = readFileSync(cssPath, 'utf8');
  const re = /\/\* @utilities:start[\s\S]*?@utilities:end \*\//;
  css = re.test(css) ? css.replace(re, () => block) : css.trimEnd() + '\n\n' + block + '\n';
  writeFileSync(cssPath, css);
  return UTILITY_COUNT;
}
