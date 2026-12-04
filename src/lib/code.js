/* Code helpers: syntax highlighter, CSS mask rule, usage snippets, CDN urls. */
import { SkyeeIcons } from './skyee-icons.js';
import { CFG } from '../config.js';
import { esc } from './utils.js';

const TOKEN = /(<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|(?:^|[\s;])\/\/[^\n]*|#\s[^\n]*$)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(<\/?[A-Za-z][\w:-]*|\/?>)|\b(import|from|export|default|const|let|var|function|return|new|class|extends|async|await|npm|npx|install|if|else)\b/gm;
/** Returns an HTML string with <span class="tk-*"> tokens (input is escaped). */
export function highlight(code) {
  let out = '', last = 0, m; TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(code))) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] != null ? 'tk-c' : m[2] != null ? 'tk-s' : m[3] != null ? 'tk-t' : 'tk-k';
    out += `<span class="${cls}">${esc(m[0])}</span>`;
    last = TOKEN.lastIndex;
    if (m[0] === '') TOKEN.lastIndex++;
  }
  return out + esc(code.slice(last));
}

/** CSS rule for one icon (used by the "CSS" snippet and My-icons export). */
export function maskRule(name, markup) {
  markup = markup.replace(/var\([^)]*\)/g, '#000');
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>" + markup.replace(/"/g, "'") + '</svg>';
  return `.sky-icon-${name}{--sky-icon-img:url("data:image/svg+xml,${encodeURIComponent(svg)}")}`;
}

/** CDN / self-host URL for a file inside dist/. */
export const cdn = (file) => CFG.cdnBase + file;
export function selfUrl(file) {
  if (!/^https?:$/.test(location.protocol)) return 'https://YOUR-DOMAIN/dist/' + file;
  return location.origin + '/dist/' + file;
}

/** Usage snippets for the icon drawer / docs: [{ label, lang, code }] */
export function snippets(name, o = {}) {
  const size = o.size || 24, stroke = o.stroke || 2, color = o.color && o.color !== 'currentColor' ? o.color : null;
  const markup = o.markup || SkyeeIcons.get(name);
  const inline = SkyeeIcons.svg(null, { markup, size, stroke, color: color || 'currentColor' });
  const style = (size !== 24 ? `font-size:${size}px;` : '') + (color ? `color:${color};` : '');
  const styleAttr = style ? ` style="${style}"` : '';
  const pkg = CFG.npm;
  const reactStyle = style ? ' style={{ ' + (size !== 24 ? 'fontSize: ' + size : '') + (color ? (size !== 24 ? ', ' : '') + "color: '" + color + "'" : '') + ' }}' : '';
  return [
    { label: 'HTML', lang: 'html', code: `<link rel="stylesheet" href="${cdn('skyee-icons.min.css')}">\n\n<i class="sky-icon sky-icon-${name}"${styleAttr} aria-hidden="true"></i>` },
    { label: 'Web component', lang: 'html', code: `<script src="${cdn('skyee-icons.min.js')}"></script>\n\n<sky-icon name="${name}" size="${size}"${stroke !== 2 ? ` stroke="${stroke}"` : ''}${color ? ` color="${color}"` : ''}></sky-icon>` },
    { label: 'SVG', lang: 'svg', code: inline },
    { label: 'React', lang: 'jsx', code: `import '${pkg}/dist/skyee-icons.min.css';\n\nexport function Example() {\n  return <i className="sky-icon sky-icon-${name}"${reactStyle} aria-hidden="true" />;\n}` },
    { label: 'Vue', lang: 'vue', code: `<script setup>\nimport '${pkg}/dist/skyee-icons.min.css';\n</script>\n\n<template>\n  <i class="sky-icon sky-icon-${name}"${styleAttr} aria-hidden="true"></i>\n</template>` },
    { label: 'CSS', lang: 'css', code: '/* needs the .sky-icon base class from skyee-icons.css */\n' + maskRule(name, markup) },
  ];
}
