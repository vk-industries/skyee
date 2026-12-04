/* Clipboard, downloads, tiny ZIP writer, SVG → PNG */
import { toast } from './toast.jsx';

export function copy(text, label) {
  const ok = () => { toast((label || 'Copied') + ' to clipboard', 'success', { log: false, timeout: 1800 }); return true; };
  const fallback = () => {
    const ta = document.createElement('textarea'); ta.style.cssText = 'position:fixed;opacity:0'; ta.setAttribute('aria-hidden', 'true'); ta.value = text;
    document.body.appendChild(ta); ta.select();
    let r = false; try { r = document.execCommand('copy'); } catch (e) { r = false; }
    ta.remove();
    if (r) return ok();
    toast('Copy was blocked by the browser. Select the text and press Ctrl+C.', 'error');
    return false;
  };
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(ok, fallback);
  return Promise.resolve(fallback());
}

export function download(name, data, mime) {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mime || 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; a.style.display = 'none';
  document.body.appendChild(a); a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1500);
}

const crcT = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u) { let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = crcT[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
/** files: [{ name, data: string | Uint8Array }] → Blob (store-only ZIP) */
export function zip(files) {
  const enc = new TextEncoder(), parts = [], central = []; let offset = 0, csize = 0;
  files.forEach((f) => {
    const name = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(data);
    const l = new DataView(new ArrayBuffer(30));
    l.setUint32(0, 0x04034b50, true); l.setUint16(4, 20, true); l.setUint16(6, 0x0800, true); l.setUint16(12, 0x21, true);
    l.setUint32(14, crc, true); l.setUint32(18, data.length, true); l.setUint32(22, data.length, true); l.setUint16(26, name.length, true);
    parts.push(l.buffer, name, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(14, 0x21, true);
    c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, offset, true);
    central.push(c.buffer, name);
    csize += 46 + name.length; offset += 30 + name.length + data.length;
  });
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, offset, true);
  return new Blob([...parts, ...central, e.buffer], { type: 'application/zip' });
}

export function svgToPng(svgText, size, bg) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    img.onload = () => {
      try {
        const cv = document.createElement('canvas'); cv.width = cv.height = size; const ctx = cv.getContext('2d');
        if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, size, size); }
        ctx.drawImage(img, 0, 0, size, size);
        URL.revokeObjectURL(url);
        cv.toBlob((b) => (b ? res(b) : rej(new Error('PNG export failed'))), 'image/png');
      } catch (e) { rej(e); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Could not render this SVG')); };
    img.src = url;
  });
}
