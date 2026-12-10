
/* Icon library: search, categories, multi-select → ZIP, details drawer (#/icons/<name>) */
import { useEffect, useMemo, useRef, useState } from 'react';
import { SkyeeIcons } from '../lib/skyee-icons.js';
import { store } from '../lib/store.js';
import { debounce } from '../lib/utils.js';
import { custom, useIcons } from '../lib/custom.js';
import { copy, download, zip, svgToPng } from '../lib/files.js';
import { maskRule, snippets } from '../lib/code.js';
import { toast } from '../lib/toast.jsx';
import { confirmDialog } from '../lib/modal.jsx';
import Icon from '../components/Icon.jsx';
import CodeBlock from '../components/CodeBlock.jsx';
import Tabs from '../components/Tabs.jsx';
import BusyButton from '../components/BusyButton.jsx';
import { EmptyView } from '../components/States.jsx';

const PAGE_SIZE = 120;

function zipFor(names) {
  const files = [], sprite = [], css = [], meta = [];

  names.forEach((n) => {
    const m = SkyeeIcons.get(n);
    if (!m) return;

    files.push({
      name: `svg/${n}.svg`,
      data: SkyeeIcons.svg(null, { markup: m, size: 24 }) + '\n'
    });

    sprite.push(
      `<symbol id="sky-icon-${n}" viewBox="0 0 24 24">${m}</symbol>`
    );

    css.push(maskRule(n, m));
    meta.push({ name: n, markup: m });
  });

  files.push({
    name: 'sprite.svg',
    data: '<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n' +
      sprite.join('\n') +
      '\n</svg>\n'
  });

  files.push({
    name: 'icons.css',
    data: '/* Requires the .sky-icon base class from skyee-icons.css */\n' +
      css.join('\n') + '\n'
  });

  files.push({
    name: 'icons.json',
    data: JSON.stringify(meta, null, 1)
  });

  return zip(files);
}

const closeDrawer = () => {
  location.replace('#/icons');
};

const later = () => new Promise((r) => setTimeout(r, 30));

function Slider({ label, v, min, max, step, onChange }) {
  return (
    <div className="ctrl-row">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={v}
        aria-label={label}
        onChange={(e) => onChange(+e.target.value)}
      />
    </div>
  );
}

function Drawer({ name }) {
  const all = useIcons();
  const info = all.find((i) => i.name === name);

  const [st, setSt] = useState({
    size: 96,
    stroke: 2,
    color: ''
  });

  const prev = useRef(document.activeElement);
  const head = useRef(null);

  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeDrawer();
      }
    };

    document.addEventListener('keydown', k, true);
    document.body.classList.add('no-scroll');

    const t = setTimeout(() => {
      if (head.current) head.current.focus();
    }, 30);

    const p = prev.current;

    return () => {
      document.removeEventListener('keydown', k, true);
      document.body.classList.remove('no-scroll');
      clearTimeout(t);

      if (p && p.focus) {
        try {
          p.focus();
        } catch (e) {
          /* ignore */
        }
      }
    };
  }, []);

  useEffect(() => {
    if (!info) {
      toast(`There is no icon named “${name}”.`, 'warning');
      closeDrawer();
    }
  }, [info, name]);

  if (!info) return null;

  const svgText = (color) => SkyeeIcons.svg(null, {
    markup: SkyeeIcons.get(name),
    size: st.size,
    stroke: st.stroke,
    color: color || st.color || 'currentColor'
  });

  const del = () => confirmDialog(
    `Delete “${name}” from My icons? This cannot be undone.`,
    {
      danger: true,
      ok: 'Delete',
      title: 'Delete icon'
    }
  ).then((y) => {
    if (y) {
      custom.remove(name);
      closeDrawer();
      toast(`“${name}” deleted`, 'success');
    }
  });

  return (
    <div
      className="drawer-back"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeDrawer();
      }}
    >
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={'Icon ' + name}
      >
        <div className="drawer-head">
          <h2>sky-icon-{name}</h2>
          <button
            className="btn-icon"
            aria-label="Close details"
            ref={head}
            onClick={closeDrawer}
          >
            <Icon name="x" />
          </button>
        </div>

        <div className="drawer-body">
          <div
            className="preview-box"
            dangerouslySetInnerHTML={{
              __html: SkyeeIcons.svg(name, {
                size: st.size,
                stroke: st.stroke,
                color: st.color || 'currentColor',
                title: name
              })
            }}
          />

          <div className="row">
            <span className="badge" style={{ textTransform: 'capitalize' }}>
              {info.category}
            </span>
            <span className="badge">
              {info.custom ? 'My icon' : 'Built-in'}
            </span>
            <span className="muted" style={{ fontSize: '.82rem' }}>
              {info.tags}
            </span>
          </div>

          <div className="grid">
            <Slider
              label="Size"
              v={st.size}
              min={16}
              max={160}
              step={2}
              onChange={(v) => setSt({ ...st, size: v })}
            />

            <Slider
              label="Stroke"
              v={st.stroke}
              min={0.5}
              max={3}
              step={0.25}
              onChange={(v) => setSt({ ...st, stroke: v })}
            />

            <div className="ctrl-row">
              <span>Colour</span>
              <div className="row">
                <input
                  type="color"
                  value={st.color || '#051329'}
                  aria-label="Colour"
                  onChange={(e) =>
                    setSt({ ...st, color: e.target.value })
                  }
                />

                <button
                  className="btn btn-sm btn-ghost"
                  type="button"
                  onClick={() => setSt({ ...st, color: '' })}
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          <div className="row">
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => copy(svgText(), 'SVG')}
            >
              <Icon name="copy" />Copy SVG
            </button>

            <button
              className="btn"
              type="button"
              onClick={() => {
                download(name + '.svg', svgText() + '\n', 'image/svg+xml');
                toast(name + '.svg downloaded', 'success', { log: false });
              }}
            >
              <Icon name="download" />SVG
            </button>

            <BusyButton
              className="btn"
              busyLabel="Rendering…"
              onRun={() =>
                svgToPng(svgText(st.color || '#000000'), 512).then((b) => {
                  download(name + '.png', b);
                  toast(name + '.png downloaded', 'success', { log: false });
                })
              }
            >
              <Icon name="image" />PNG
            </BusyButton>

            <a
              className="btn"
              href={'#/studio?from=' + encodeURIComponent(name)}
            >
              <Icon name="bezier" />
              {info.custom ? 'Edit' : 'Remix'}
            </a>

            {info.custom ? (
              <button
                className="btn btn-ghost"
                type="button"
                onClick={del}
              >
                <Icon name="trash" />Delete
              </button>
            ) : null}
          </div>

          <Tabs
            key={name}
            items={snippets(name, st).map((s) => ({
              label: s.label,
              content: (
                <CodeBlock
                  code={s.code}
                  lang={s.lang}
                  label={s.label + ' code'}
                />
              )
            }))}
          />
        </div>
      </aside>
    </div>
  );
}

export default function Icons({ route }) {
  const all = useIcons();

  const [f, setF] = useState(() => ({
    q: '',
    cat: 'all',
    size: 30,
    color: '',
    view: 'grid',
    ...store.get('lib', {})
  }));

  const [sel, setSel] = useState({});
  const [selMode, setSelMode] = useState(false);
  const [text, setText] = useState('');

  // Performance: control the number of rendered icon cards.
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const set = (p) => setF((s) => {
    const n = { ...s, ...p };

    store.set('lib', {
      size: n.size,
      color: n.color,
      view: n.view
    });

    return n;
  });

  const rq = route.query;

  useEffect(() => {
    if (rq.cat || rq.q != null) {
      setF((s) => ({
        ...s,
        cat: rq.cat || s.cat,
        q: rq.q != null ? rq.q : s.q
      }));

      if (rq.q != null) setText(rq.q);
    }
  }, [rq.cat, rq.q]);

  const debQ = useMemo(
    () => debounce((v) => setF((s) => ({ ...s, q: v })), 120),
    []
  );

  useEffect(() => () => {
    debQ.cancel && debQ.cancel();
  }, [debQ]);

  // Category counts.
  const cats = useMemo(() => {
    const c = {};

    all.forEach((i) => {
      c[i.category] = (c[i.category] || 0) + 1;
    });

    return c;
  }, [all]);

  const nCustom = all.filter((i) => i.custom).length;

  // Search and filter the complete icon collection.
  const list = useMemo(() => {
    const words = f.q.trim().toLowerCase().split(/\s+/).filter(Boolean);

    return all.filter((i) => {
      if (
        f.cat === 'custom'
          ? !i.custom
          : f.cat !== 'all' && i.category !== f.cat
      ) {
        return false;
      }

      if (!words.length) return true;

      const hay = i.name + ' ' + i.tags + ' ' + i.category;

      return words.every((w) => hay.includes(w));
    }).sort((a, b) =>
      (b.custom ? 1 : 0) - (a.custom ? 1 : 0)
    );
  }, [all, f.q, f.cat]);

  // Reset visible items when filters or view change.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [f.q, f.cat, f.view]);

  // Render only the current batch.
  const visibleList = useMemo(() => {
    return list.slice(0, visibleCount);
  }, [list, visibleCount]);

  const tile = (i) => (
    <button
      key={i.name}
      type="button"
      className="tile"
      aria-pressed={selMode ? !!sel[i.name] : undefined}
      title={i.name}
      data-name={i.name}
      onClick={() => {
        if (selMode) {
          setSel((s) => {
            const n = { ...s };

            if (n[i.name]) {
              delete n[i.name];
            } else {
              n[i.name] = 1;
            }

            return n;
          });
        } else {
          location.hash = '#/icons/' + i.name;
        }
      }}
    >
      <span className="tick">
        <Icon name="check" />
      </span>

      <Icon name={i.name} />

      <span className="n">{i.name}</span>

      {i.custom ? <span className="badge own">mine</span> : null}

      {f.view === 'list' ? (
        <span className="cat">{i.category}</span>
      ) : null}
    </button>
  );

  // Keep the existing category grouping behaviour.
  // Only the currently visible icons are grouped and rendered.
  const group = f.cat === 'all' && !f.q.trim() && f.view === 'grid';

  const groups = useMemo(() => {
    if (!group) return null;

    const by = {};

    visibleList.forEach((i) => {
      const k = i.custom ? 'my icons' : i.category;

      (by[k] = by[k] || []).push(i);
    });

    return Object.keys(by)
      .sort((a, b) =>
        a === 'my icons' ? -1 : b === 'my icons' ? 1 : 0
      )
      .map((k) => [k, by[k]]);
  }, [group, visibleList]);

  const nSel = Object.keys(sel).length;

  const toggleSel = () => {
    setSelMode(!selMode);
    setSel({});
  };

  const validName = /^[a-z0-9][a-z0-9-]{0,39}$/.test(f.q.trim());

  // Import icon collection.
  const importSet = () => {
    const input = document.createElement('input');

    input.type = 'file';
    input.accept = '.json,application/json';

    input.addEventListener('change', () => {
      const file = input.files[0];

      if (!file) return;

      const fr = new FileReader();

      fr.onerror = () => toast(
        'Could not read that file.',
        'error',
        { title: 'Import failed' }
      );

      fr.onload = () => {
        try {
          const n = custom.importJson(String(fr.result));

          toast(
            `${n} icon${n === 1 ? '' : 's'} imported into My icons.`,
            n ? 'success' : 'warning',
            { title: 'Import finished' }
          );
        } catch (e) {
          toast(e.message, 'error', { title: 'Import failed' });
        }
      };

      fr.readAsText(file);
    });

    input.click();
  };

  const chip = (id, label, n) => (
    <button
      key={id}
      className="chip"
      type="button"
      aria-pressed={f.cat === id}
      style={{ textTransform: 'capitalize' }}
      onClick={() => set({ cat: id })}
    >
      {label}
      <small>{n}</small>
    </button>
  );

  const loadMore = () => {
    setVisibleCount((count) =>
      Math.min(count + PAGE_SIZE, list.length)
    );
  };

  return (
    <div
      className={`${selMode ? 'select-mode ' : ''}${f.view === 'list' ? 'icon-list' : ''}`}
      style={{
        '--tile-size': f.size + 'px',
        '--tile-color': f.color || 'currentColor'
      }}
    >
      <div className="page-head row between">
        <div>
          <h1>Icon library</h1>
          <p>
            Click an icon for code, SVG and PNG downloads.
            Select several to download a ZIP.
          </p>
        </div>

        <div className="row">
          <button
            className="btn"
            type="button"
            aria-pressed={selMode}
            onClick={toggleSel}
          >
            <Icon name="check-circle" />Select
          </button>

          <BusyButton
            className="btn"
            busyLabel="Building ZIP…"
            onRun={async () => {
              await later();

              download(
                'skyee-icons-all.zip',
                zipFor(all.map((i) => i.name))
              );

              toast(
                `All ${all.length} icons downloaded as SVG, sprite, CSS and JSON.`,
                'success',
                { title: 'Download ready' }
              );
            }}
          >
            <Icon name="archive" />Download all
          </BusyButton>

          <button
            className="btn"
            type="button"
            onClick={() => {
              if (!custom.count()) {
                toast(
                  'You have no saved icons yet. Create one in the Studio.',
                  'info'
                );
                return;
              }

              download('my-icons.zip', custom.bundle());

              toast(
                'Your icons were exported with CSS, sprite and a re-importable JSON.',
                'success',
                { title: 'Exported' }
              );
            }}
          >
            <Icon name="upload" />Export mine
          </button>

          <button
            className="btn"
            type="button"
            onClick={importSet}
          >
            <Icon name="download" />Import set
          </button>
        </div>
      </div>

      <div className="lib-bar">
        <div className="input-ico">
          <Icon name="search" />

          <input
            type="search"
            placeholder={`Search ${all.length} icons…  (try “arrow”, “user”, “file”)`}
            aria-label="Search icons"
            value={text}
            autoComplete="off"
            spellCheck="false"
            onChange={(e) => {
              setText(e.target.value);
              debQ(e.target.value);
            }}
          />
        </div>

        <div className="chips" role="group" aria-label="Categories">
          {chip('all', 'All', all.length)}

          {nCustom
            ? chip('custom', 'My icons', nCustom)
            : null}

          {Object.keys(cats)
            .filter((c) => c !== 'custom')
            .map((c) => chip(c, c, cats[c]))}
        </div>

        <div className="row between">
          <span className="muted" role="status">
            {list.length}
            {list.length === 1 ? ' icon' : ' icons'}
            {f.q ? ` match “${f.q}”` : ''}
          </span>

          <div className="row">
            <span className="row" style={{ gap: 6 }}>
              <Icon name="maximize" className="muted" />

              <div style={{ width: 110 }}>
                <input
                  type="range"
                  min="16"
                  max="56"
                  step="2"
                  value={f.size}
                  aria-label="Icon size"
                  onChange={(e) => set({ size: +e.target.value })}
                />
              </div>
            </span>

            <input
              type="color"
              value={f.color || '#051329'}
              aria-label="Icon colour"
              onChange={(e) => set({ color: e.target.value })}
            />

            <div className="seg" role="group" aria-label="View">
              {['grid', 'list'].map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={f.view === v}
                  aria-label={v + ' view'}
                  onClick={() => set({ view: v })}
                >
                  <Icon name={v} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div>
        {!list.length ? (
          <EmptyView
            title="No icons found"
            message={
              f.q
                ? `Nothing matches “${f.q}”. Try a shorter word, or create it yourself.`
                : 'This category is empty.'
            }
            actions={
              <>
                <button
                  className="btn"
                  onClick={() => {
                    setText('');
                    setF((s) => ({
                      ...s,
                      q: '',
                      cat: 'all'
                    }));
                  }}
                >
                  Clear filters
                </button>

                {validName ? (
                  <a
                    className="btn btn-primary"
                    href={'#/studio?new=1&name=' + encodeURIComponent(f.q.trim())}
                  >
                    <Icon name="plus" />
                    Create “{f.q.trim()}”
                  </a>
                ) : null}
              </>
            }
          />
        ) : groups ? (
          groups.map(([k, items]) => (
            <div key={k}>
              <div className="cat-title">
                <h2 style={{ margin: 0 }}>{k}</h2>
                <small>
                  {k === 'my icons'
                    ? nCustom
                    : cats[k] || items.length}
                </small>
              </div>

              <div className="icon-grid">
                {items.map(tile)}
              </div>
            </div>
          ))
        ) : (
          <div className="icon-grid">
            {visibleList.map(tile)}
          </div>
        )}
      </div>

      {/* Pagination: load more icons without rendering the full collection */}
      {visibleCount < list.length && (
        <div
          className="row"
          style={{
            justifyContent: 'center',
            padding: '28px 0'
          }}
        >
          <button
            type="button"
            className="btn btn-primary"
            onClick={loadMore}
          >
            Load More Icons (
            {Math.min(PAGE_SIZE, list.length - visibleCount)}
            )
          </button>
        </div>
      )}

      <p
        className="muted"
        style={{ textAlign: 'center', paddingBottom: 20 }}
      >
        Showing {Math.min(visibleCount, list.length)} of {list.length} icons
      </p>

      <div
        className={`sel-bar${selMode ? ' on' : ''}`}
        role="region"
        aria-label="Selection actions"
      >
        <b>{nSel} selected</b>

        <button
          className="btn"
          type="button"
          onClick={() => {
            const n = {};

            // Select only currently rendered icons.
            visibleList.forEach((i) => {
              n[i.name] = 1;
            });

            setSel(n);
          }}
        >
          Select all shown
        </button>

        <div className="grow" />

        <button
          className="btn"
          type="button"
          disabled={!nSel}
          onClick={() => copy(Object.keys(sel).join(', '), 'Names')}
        >
          <Icon name="copy" />Copy names
        </button>

        <BusyButton
          className="btn btn-primary"
          disabled={!nSel}
          busyLabel="Building ZIP…"
          onRun={async () => {
            const names = Object.keys(sel);

            await later();

            download(
              'skyee-icons-selection.zip',
              zipFor(names)
            );

            toast(
              `${names.length} icons packed into a ZIP.`,
              'success',
              { title: 'Download ready' }
            );
          }}
        >
          <Icon name="archive" />Download ZIP
        </BusyButton>

        <button
          className="btn-icon"
          aria-label="Exit selection mode"
          style={{ color: '#fff' }}
          onClick={toggleSel}
        >
          <Icon name="x" />
        </button>
      </div>

      {route.parts[0] ? (
        <Drawer key={route.parts[0]} name={route.parts[0]} />
      ) : null}
    </div>
  );
}
