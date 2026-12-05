import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FILTERS, PANELS, TYPES, cellCount, fullImage, thumbUrl, typeByKey } from '../config.js';
import { useCores } from '../hooks/useCores.js';
import { IconCheck, IconDownload, IconExternal, IconFilter, IconLink } from '../components/Icons.jsx';
import { isOn, useFeature } from '../features.js';
import DatasetStats from '../components/DatasetStats.jsx';
import ImageViewer from '../components/ImageViewer.jsx';

const NA = `${import.meta.env.BASE_URL}logo_NA.png`;
const allFilters = () => Object.fromEntries(FILTERS.map(([id]) => [id, 'All']));
const isMobile = () => window.matchMedia('(max-width: 960px)').matches;

// Link to one image. With the "Data browser tools" feature on, active filters are kept in the link too.
function dataLink(core, type, filters) {
  const q = new URLSearchParams();
  if (filters && isOn('dataTools')) FILTERS.forEach(([id]) => filters[id] !== 'All' && q.set(id, filters[id]));
  q.set('core', core.he);
  q.set('image', type.key);
  return `#data?${q.toString().replace(/\+/g, '%20')}`;
}

// Filter values given in the URL, e.g. #data?CaseType=Pleural&Grade=High (only known options are used).
function filtersFromParams(params) {
  const out = {};
  FILTERS.forEach(([id, , opts]) => {
    const v = params.get(id);
    if (v && opts.includes(v)) out[id] = v;
  });
  return out;
}

const CSV_COLS = [
  ['he', 'Core ID (H&E)'],
  ...FILTERS.map(([id, label]) => [id, label]),
  ['SurvivalPeriod', 'Survival period (months)'],
  ['n1', 'Cell count (Panel-Marker)'],
  ['n2', 'Cell count (Panel-Protein)'],
];

function downloadCsv(list, filters) {
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const base = `${window.location.origin}${window.location.pathname}`;
  const lines = [
    [...CSV_COLS.map(([, l]) => l), 'Link'].map(esc).join(','),
    ...list.map((c) => [...CSV_COLS.map(([k]) => c[k]), base + dataLink(c, TYPES[0])].map(esc).join(',')),
  ];
  const active = FILTERS.filter(([id]) => filters[id] !== 'All').map(([id]) => filters[id].replace(/\W+/g, '-'));
  const name = `meso-atlas-cores${active.length ? '_' + active.join('_') : ''}.csv`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------------- filters ---------------- */
function Filters({ filters, setFilters, total, shown, list }) {
  const [open, setOpen] = useState(false);
  const tools = useFeature('dataTools');
  const active = FILTERS.filter(([id]) => filters[id] !== 'All').length;
  return (
    <section className="card filters-card" aria-labelledby="filters-h">
      <div className="filters-head">
        <h2 id="filters-h" className="card-title">
          <IconFilter /> Filter cores
          {active > 0 && <span className="badge">{active} active</span>}
        </h2>
        <div className="filters-meta">
          <span className="muted" aria-live="polite">
            Showing <strong>{shown}</strong> of {total} cores
          </span>
          {active > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFilters(allFilters())}>
              Reset
            </button>
          )}
          {tools && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={!shown}
              onClick={() => downloadCsv(list, filters)}
              title="Download the metadata of the cores shown, as a spreadsheet"
            >
              <IconDownload width="16" height="16" /> Download table (CSV)
            </button>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm filters-toggle"
            aria-expanded={open}
            aria-controls="filters-grid"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? 'Hide filters' : 'Show filters'}
          </button>
        </div>
      </div>
      <div id="filters-grid" className={`filters-grid${open ? ' open' : ''}`}>
        {FILTERS.map(([id, label, opts]) => (
          <div className="field" key={id}>
            <label htmlFor={`f-${id}`}>{label}</label>
            <select
              id={`f-${id}`}
              value={filters[id]}
              className={filters[id] !== 'All' ? 'is-set' : ''}
              onChange={(e) => setFilters((f) => ({ ...f, [id]: e.target.value }))}
            >
              {opts.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- core picker ---------------- */
function Picker({ list, core, onPick }) {
  const [q, setQ] = useState('');
  const gridRef = useRef(null);
  // Keep the selected core visible inside the scrolling grid (e.g. after a deep link)
  useEffect(() => {
    const grid = gridRef.current;
    const el = grid?.querySelector('.core-btn.sel');
    if (!grid || !el) return;
    const g = grid.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.top < g.top || r.bottom > g.bottom) grid.scrollTop += r.top - g.top - g.height / 2 + r.height / 2;
  }, [core]);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? list.filter((c) => c.he.toLowerCase().includes(s)) : list;
  }, [list, q]);

  return (
    <aside className="card picker" aria-labelledby="picker-h">
      <div className="picker-head">
        <h2 id="picker-h" className="card-title">Cores <span className="count">{list.length}</span></h2>
        <input
          type="search"
          className="input"
          placeholder="Search core ID…"
          aria-label="Search core ID"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {shown.length === 0 ? (
        <p className="muted picker-empty">{list.length ? 'No core matches this ID.' : 'No core for current selection.'}</p>
      ) : (
        <ul className="picker-grid" ref={gridRef}>
          {shown.map((c) => (
            <li key={c.he}>
              <button
                type="button"
                className={`core-btn${core && c.he === core.he ? ' sel' : ''}`}
                aria-pressed={core && c.he === core.he}
                title={c.he}
                onClick={() => onPick(c)}
              >
                <img
                  loading="lazy"
                  decoding="async"
                  src={thumbUrl(c, TYPES[0])}
                  alt={c.he}
                  width="70"
                  height="70"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

/* ---------------- image-type strip ---------------- */
function Strip({ core, type, onType }) {
  return (
    <div className="strip" role="group" aria-label="Image type">
      {PANELS.map((p) => (
        <div className={`strip-group strip-g${p.id}`} key={p.id}>
          <div className="strip-label">{p.name}</div>
          <div className="strip-items">
            {TYPES.filter((t) => t.panel === p.id).map((t) => {
              const src = thumbUrl(core, t);
              return (
                <button
                  type="button"
                  key={t.key}
                  className={`strip-item${t.key === type.key ? ' sel' : ''}`}
                  aria-pressed={t.key === type.key}
                  aria-label={`${t.label}${p.id ? ` (${p.name})` : ''}`}
                  onClick={() => onType(t)}
                >
                  <img src={src || NA} alt="" loading="lazy" decoding="async" width="64" height="64" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- large image + actions ---------------- */
function BigImage({ core, type, filters }) {
  const { url, name } = fullImage(core, type);
  // Load status, keyed by URL: a new image is 'loading' until its own load/error event,
  // and a fast (cached) load can't be overwritten by a reset that runs later.
  const [st, setSt] = useState({ url, v: 'loading' });
  const status = st.url === url ? st.v : 'loading';
  const setStatus = (v) => setSt({ url, v });
  const [dl, setDl] = useState(false);
  const [copied, setCopied] = useState(false);
  const viewer = useFeature('viewer');

  const download = async () => {
    setDl(true);
    try {
      const blob = await (await fetch(url)).blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch {
      window.open(url, '_blank');
    }
    setDl(false);
  };

  const copy = async () => {
    const link = `${window.location.origin}${window.location.pathname}${dataLink(core, type, filters)}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link:', link);
    }
  };

  return (
    <div className="big">
      <div className={`big-frame is-${status}${viewer ? ' has-viewer' : ''}`}>
        {status === 'loading' && <div className="spinner" role="status" aria-label="Loading image" />}
        {status === 'error' ? (
          <p className="big-error">Image data is not available for this core.</p>
        ) : viewer ? (
          <ImageViewer
            url={url}
            name={name}
            alt={`${type.label} image of core ${core.he}`}
            onLoad={() => setStatus('ok')}
            onError={() => setStatus('error')}
          />
        ) : status === 'error' ? (
          <p className="big-error">Image data is not available for this core.</p>
        ) : (
          <a href={url} target="_blank" rel="noopener" title="Open full-size image">
            <img
              key={url}
              src={url}
              alt={`${type.label} image of core ${core.he}`}
              decoding="async"
              onLoad={() => setStatus('ok')}
              onError={() => setStatus('error')}
            />
          </a>
        )}
      </div>
      {status === 'ok' && (
        <div className="actions">
          <a className="btn btn-ghost" href={url} target="_blank" rel="noopener">
            <IconExternal width="16" height="16" /> View full size
          </a>
          <button type="button" className="btn btn-primary" onClick={download} disabled={dl}>
            <IconDownload width="16" height="16" /> {dl ? 'Downloading…' : 'Download image'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={copy}>
            {copied ? <IconCheck width="16" height="16" /> : <IconLink width="16" height="16" />}
            {copied ? 'Link copied' : 'Copy link to this image'}
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- core features ---------------- */
function Features({ core, type }) {
  const n = cellCount(core, type);
  return (
    <aside className="features" aria-labelledby="features-h">
      <h3 id="features-h" className="sec-title">Core features</h3>
      <dl className="kv">
        {FILTERS.map(([id, label]) => (
          <div key={id}><dt>{label}</dt><dd>{core[id]}</dd></div>
        ))}
        <div><dt>Survival period</dt><dd>{core.SurvivalPeriod} months</dd></div>
        <div><dt>Number of cells</dt><dd>{n ?? 'N/A'}</dd></div>
      </dl>
      {type.panel !== 0 && (
        <p className="dapi-note"><span className="dapi-dot" aria-hidden /> DAPI in <strong className="dapi">blue color</strong></p>
      )}
    </aside>
  );
}

/* ---------------- page ---------------- */
export default function Data({ params }) {
  const { cores, error } = useCores();
  const [filters, setFilters] = useState(allFilters);
  const [coreId, setCoreId] = useState(null);
  const [typeKey, setTypeKey] = useState('H&E');
  const viewerRef = useRef(null);
  const statsOn = useFeature('stats');
  const [view, setView] = useState(() => (params.get('view') === 'stats' ? 'stats' : 'images'));
  const showStats = statsOn && view === 'stats';

  // Deep links: #data?core=<H&E id>&image=<type key>
  const tools = useFeature('dataTools');
  const pCore = params.get('core');
  const pImage = params.get('image');
  const pKey = params.toString();
  useEffect(() => {
    if (!cores) return;
    const fromUrl = tools ? filtersFromParams(params) : {};
    if (Object.keys(fromUrl).length) setFilters({ ...allFilters(), ...fromUrl });
    else if (pCore) setFilters(allFilters());
    if (pCore && cores.some((c) => c.he === pCore)) setCoreId(pCore);
    if (pImage) setTypeKey(typeByKey(pImage).key);
    setView(params.get('view') === 'stats' ? 'stats' : 'images');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cores, pKey, tools]);

  const list = useMemo(
    () => (cores || []).filter((c) => FILTERS.every(([id]) => filters[id] === 'All' || c[id] === filters[id])),
    [cores, filters],
  );
  const core = list.find((c) => c.he === coreId) || list[0] || null;
  const type = typeByKey(typeKey);

  // Keep the address bar pointing at the current image (shareable), without adding history entries
  useEffect(() => {
    if (showStats) {
      const q = new URLSearchParams({ view: 'stats' });
      if (tools) FILTERS.forEach(([id]) => filters[id] !== 'All' && q.set(id, filters[id]));
      window.history.replaceState(null, '', `#data?${q.toString().replace(/\+/g, '%20')}`);
    } else if (core) window.history.replaceState(null, '', dataLink(core, type, filters));
  }, [core, type, filters, tools, showStats]);

  // From a statistics bar: add that filter, then show the matching cores' images
  const filterFromStats = useCallback((field, value) => {
    setFilters((f) => ({ ...f, [field]: value }));
    setView('images');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // ← / → step through the cores shown (Data browser tools)
  useEffect(() => {
    if (!tools || showStats) return;
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      if (e.target.closest?.('input, select, textarea, [contenteditable]')) return;
      const i = list.findIndex((c) => core && c.he === core.he);
      const next = list[i + (e.key === 'ArrowRight' ? 1 : -1)];
      if (next) {
        e.preventDefault();
        setCoreId(next.he);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tools, list, core, showStats]);

  const pick = useCallback((c) => {
    setCoreId(c.he);
    if (isMobile()) viewerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  if (error) {
    return (
      <div className="container section">
        <div className="card notice">Could not load the core table ({String(error.message)}). Please reload the page.</div>
      </div>
    );
  }

  return (
    <div className="container section data-page">
      <header className="page-head">
        <h1>Data browser</h1>
        <p className="page-sub">
          {showStats
            ? 'How the cores selected by the filters break down by clinical and pathological features. Click a bar to narrow the selection and view those cores.'
            : 'Filter tissue microarray cores by clinical features, select a core, then choose an H&E or mIF image type to view.'}
        </p>
      </header>
      {statsOn && (
        <div className="view-tabs" role="tablist" aria-label="Data views">
          {[['images', 'Image browser'], ['stats', 'Statistics']].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={view === id}
              className={`view-tab${view === id ? ' sel' : ''}`}
              onClick={() => setView(id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {!cores ? (
        <div className="card notice" role="status"><div className="spinner inline" /> Loading cores…</div>
      ) : (
        <>
          <Filters filters={filters} setFilters={setFilters} total={cores.length} shown={list.length} list={list} />
          {showStats ? (
            <DatasetStats list={list} total={cores.length} filters={filters} onFilter={filterFromStats} />
          ) : (
          <div className="data-layout">
            <Picker list={list} core={core} onPick={pick} />
            <section className="card viewer" ref={viewerRef} aria-label="Image viewer">
              {!core ? (
                <p className="viewer-empty">No core for current selection.</p>
              ) : (
                <>
                  <div className="viewer-head">
                    <div>
                      <div className="eyebrow dark">Selected core</div>
                      <h2 className="core-id">{core.he}</h2>
                      {tools && list.length > 1 && (
                        <span className="kbd-hint">
                          Core {list.findIndex((c) => c.he === core.he) + 1} of {list.length} · <kbd>←</kbd><kbd>→</kbd> to step through
                        </span>
                      )}
                    </div>
                    <ul className="tags">
                      <li>{core.Institute}</li>
                      <li>{core.CaseType}</li>
                      <li>{core.subtype}</li>
                      <li>{core.Classification}</li>
                    </ul>
                  </div>
                  <Strip core={core} type={type} onType={(t) => setTypeKey(t.key)} />
                  <div className="detail">
                    <div className="detail-main">
                      <div className="now-showing">
                        <span className="muted">Image type</span>{' '}
                        <strong>{type.label}</strong>{' '}
                        <span className="muted">· {PANELS[type.panel].name}</span>
                      </div>
                      <BigImage core={core} type={type} filters={filters} />
                    </div>
                    <Features core={core} type={type} />
                  </div>
                </>
              )}
            </section>
          </div>
          )}
        </>
      )}
    </div>
  );
}
