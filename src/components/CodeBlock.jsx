import { useState } from 'react';
import { highlight } from '../lib/code.js';
import { copy } from '../lib/files.js';

/** Highlighted code with a Copy button. */
export default function CodeBlock({ code, lang, label }) {
  const [done, setDone] = useState(false);
  const onCopy = () => copy(code, label || 'Code').then((ok) => { if (ok === false) return; setDone(true); setTimeout(() => setDone(false), 1400); });
  return (
    <div className="code">
      {lang ? <span className="lang">{lang}</span> : null}
      <button className="btn copy" type="button" aria-label={`Copy ${label || 'code'}`} onClick={onCopy}>{done ? 'Copied' : 'Copy'}</button>
      <pre tabIndex={0}><code dangerouslySetInnerHTML={{ __html: highlight(code) }} /></pre>
    </div>
  );
}
