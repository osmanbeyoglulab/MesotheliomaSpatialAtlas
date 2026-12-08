import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  IconCamera, IconCheck, IconClose, IconCopy, IconDownload, IconExpand, IconHome, IconLasso, IconMinus, IconMove, IconPlus, IconRect,
  IconSun, IconZoomBox,
} from './Icons.jsx';

// Interactive image viewer for the Data page (feature "viewer"):
//   • a modebar like the spatial maps' (Plotly) toolbar: snapshot, box zoom, pan, zoom in/out,
//     reset (also double-click), full screen; plus brightness / contrast
//   • zoom (box, wheel, pinch, +/−, keyboard + − 0) and pan (drag)
//   • clip a region with a rectangle or a freehand outline, at full image resolution,
//     then download it as PNG or copy it to the clipboard
//   • brightness / contrast (applied to clips too), full screen
// Images come from raw.githubusercontent.com, which sends Access-Control-Allow-Origin: *,
// so the pixels can be read into a canvas for clipping.

const MAX_SCALE = 6; // 600% of the image's own pixels
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// [id, button label, icon, hint title, hint text]
const TOOLS = [
  ['zoom', 'Zoom', IconZoomBox, 'Zoom', <>drag a box on the image to zoom (or use the mouse wheel, or pinch). Double-click or <em>Reset</em> to see the whole image again.</>],
  ['pan', 'Pan', IconMove, 'Pan', <>drag (or swipe with two fingers) to move the image. Mouse wheel or pinch to zoom; double-click or <em>Reset</em> to see the whole image again.</>],
  ['rect', 'Rectangle clip', IconRect, 'Rectangle clip', <>drag a box around a region to clip it at full resolution, then download or copy it below. Click once or press Esc to remove it.</>],
  ['lasso', 'Freehand clip', IconLasso, 'Freehand clip', <>hold and draw around a region to clip it at full resolution, then download or copy it below. Click once or press Esc to remove it.</>],
];

function bounds(sel) {
  if (sel.type === 'rect') return sel;
  const xs = sel.points.map((p) => p[0]);
  const ys = sel.points.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

function normRect(a, b) {
  return { type: 'rect', x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(a[0] - b[0]), h: Math.abs(a[1] - b[1]) };
}

// Renders the selection at full resolution into a PNG blob.
function renderClip(img, sel, filter) {
  const b = bounds(sel);
  const bx = Math.floor(b.x);
  const by = Math.floor(b.y);
  const w = Math.max(1, Math.ceil(b.x + b.w) - bx);
  const h = Math.max(1, Math.ceil(b.y + b.h) - by);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (sel.type === 'lasso') {
    ctx.beginPath();
    sel.points.forEach(([px, py], i) => (i ? ctx.lineTo(px - bx, py - by) : ctx.moveTo(px - bx, py - by)));
    ctx.closePath();
    ctx.clip();
  }
  ctx.filter = filter;
  ctx.drawImage(img, -bx, -by);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve({ blob, w, h, bx, by }) : reject(new Error('Could not create image'))), 'image/png'),
  );
}

function ClipResult({ clip, name, onClear }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState(null);
  useEffect(() => {
    const u = URL.createObjectURL(clip.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [clip.blob]);
  const file = `${name.replace(/\.[a-z]+$/i, '')}_clip_${clip.bx}-${clip.by}_${clip.w}x${clip.h}.png`;
  const canCopy = typeof window.ClipboardItem === 'function' && navigator.clipboard?.write;

  const copy = async () => {
    try {
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': clip.blob })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="iv-result" role="region" aria-label="Clipped region">
      {url && <img src={url} alt="Clipped region" className="iv-result-img" />}
      <div className="iv-result-info">
        <div className="iv-result-title">Clipped region</div>
        <div className="muted iv-result-meta">
          {clip.type === 'lasso' ? 'Freehand' : 'Rectangle'} · {clip.w.toLocaleString()} × {clip.h.toLocaleString()} px at full
          resolution · from x {clip.bx.toLocaleString()}, y {clip.by.toLocaleString()}
        </div>
        <div className="iv-result-actions">
          <a className="btn btn-primary btn-sm" href={url || undefined} download={file}>
            <IconDownload width="16" height="16" /> Download PNG
          </a>
          {canCopy && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={copy}>
              {copied ? <IconCheck width="16" height="16" /> : <IconCopy width="16" height="16" />}
              {copied ? 'Copied' : 'Copy image'}
            </button>
          )}
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClear}>
            <IconClose width="16" height="16" /> Clear
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ImageViewer({ url, name, alt, onLoad, onError }) {
  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const imgRef = useRef(null);
  // Natural size of the current image. Keyed by URL so a load event that fires before
  // effects run (cached images) can never be wiped by the reset for a new image.
  const [natState, setNatState] = useState(null);
  const nat = natState && natState.url === url ? natState : null;
  const setNat = (size) => setNatState(size && { ...size, url });
  const [view, setView] = useState({ s: 1, x: 0, y: 0 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const fitRef = useRef(1);
  const [tool, setTool] = useState('zoom');
  const [snapMsg, setSnapMsg] = useState(null);
  const [drawing, setDrawing] = useState(null); // selection being drawn
  const [sel, setSel] = useState(null); // finished selection
  const [clip, setClip] = useState(null);
  const [clipError, setClipError] = useState(null);
  const [adjust, setAdjust] = useState({ open: false, b: 100, c: 100 });
  const [full, setFull] = useState(false);
  const pointers = useRef(new Map());
  const gesture = useRef(null);

  const filter = `brightness(${adjust.b}%) contrast(${adjust.c}%)`;

  // New image: reset the selection and clip
  useEffect(() => {
    setSel(null);
    setClip(null);
    setDrawing(null);
    setClipError(null);
  }, [url]);

  const fit = useCallback(() => {
    const st = stageRef.current;
    if (!st || !nat) return;
    const W = st.clientWidth;
    const H = st.clientHeight;
    const s = Math.min(W / nat.w, H / nat.h);
    fitRef.current = s;
    setView({ s, x: (W - nat.w * s) / 2, y: (H - nat.h * s) / 2 });
  }, [nat]);

  useLayoutEffect(() => {
    fit();
  }, [fit, full]);

  // Already-cached image: it may be complete before React attached onLoad
  useLayoutEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth) {
      setNat({ w: img.naturalWidth, h: img.naturalHeight });
      onLoad?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  useEffect(() => {
    const st = stageRef.current;
    if (!st || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => fit());
    ro.observe(st);
    return () => ro.disconnect();
  }, [fit]);

  const zoomAt = useCallback((factor, cx, cy) => {
    setView((v) => {
      const s = clamp(v.s * factor, fitRef.current * 0.5, MAX_SCALE);
      const k = s / v.s;
      return { s, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k };
    });
  }, []);

  const zoomCenter = (factor) => {
    const st = stageRef.current;
    if (st) zoomAt(factor, st.clientWidth / 2, st.clientHeight / 2);
  };

  // Wheel zoom (non-passive so the page does not scroll while zooming the image)
  useEffect(() => {
    const st = stageRef.current;
    if (!st) return;
    const onWheel = (e) => {
      if (!nat) return;
      e.preventDefault();
      const r = st.getBoundingClientRect();
      // Trackpad pinch arrives as wheel + ctrlKey; a mouse wheel notch is a large whole
      // number with no sideways part. Both zoom. Anything else is a trackpad two-finger
      // swipe, which moves the image (as in maps), instead of zooming it.
      const wheelNotch = e.deltaMode !== 0 || (e.deltaX === 0 && Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 50);
      if (e.ctrlKey) zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
      else if (wheelNotch) zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
      else {
        const dx = e.deltaX;
        const dy = e.deltaY;
        setView((v) => ({ ...v, x: v.x - dx, y: v.y - dy }));
      }
    };
    st.addEventListener('wheel', onWheel, { passive: false });
    return () => st.removeEventListener('wheel', onWheel);
  }, [nat, zoomAt]);

  // Full screen
  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === wrapRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else wrapRef.current?.requestFullscreen?.();
  };

  const local = (e) => {
    const r = stageRef.current.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const toImage = ([sx, sy]) => {
    const v = viewRef.current;
    return [clamp((sx - v.x) / v.s, 0, nat.w), clamp((sy - v.y) / v.s, 0, nat.h)];
  };

  const onPointerDown = (e) => {
    if (!nat || (e.pointerType === 'mouse' && e.button !== 0)) return;
    stageRef.current.focus({ preventScroll: true });
    try {
      stageRef.current.setPointerCapture(e.pointerId);
    } catch {
      /* pointer already gone; capture is only a convenience */
    }
    pointers.current.set(e.pointerId, local(e));
    const pts = [...pointers.current.values()];
    if (pts.length === 2) {
      // Two fingers: pinch-zoom, cancel any drawing
      setDrawing(null);
      const [a, b] = pts;
      gesture.current = { kind: 'pinch', d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
      return;
    }
    const p = local(e);
    if (tool === 'pan') {
      gesture.current = { kind: 'pan', last: p };
    } else {
      const ip = toImage(p);
      gesture.current = { kind: tool, start: ip, lastScreen: p };
      setDrawing(tool === 'lasso' ? { type: 'lasso', points: [ip] } : { ...normRect(ip, ip), zoom: tool === 'zoom' });
    }
  };

  const onPointerMove = (e) => {
    if (!pointers.current.has(e.pointerId)) return;
    const p = local(e);
    pointers.current.set(e.pointerId, p);
    const g = gesture.current;
    if (!g) return;
    if (g.kind === 'pinch') {
      const [a, b] = [...pointers.current.values()];
      if (!b) return;
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      // Work out the deltas now: React may run the updater after g is changed below
      const dx = m[0] - g.m[0];
      const dy = m[1] - g.m[1];
      const k = d / g.d;
      setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
      zoomAt(k, m[0], m[1]);
      g.d = d;
      g.m = m;
    } else if (g.kind === 'pan') {
      // Work out the delta now: React may run the updater after g.last is changed below
      const dx = p[0] - g.last[0];
      const dy = p[1] - g.last[1];
      setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
      g.last = p;
    } else if (g.kind === 'rect' || g.kind === 'zoom') {
      setDrawing({ ...normRect(g.start, toImage(p)), zoom: g.kind === 'zoom' });
    } else if (g.kind === 'lasso') {
      if (Math.hypot(p[0] - g.lastScreen[0], p[1] - g.lastScreen[1]) < 3) return;
      g.lastScreen = p;
      const ip = toImage(p);
      setDrawing((d) => (d ? { ...d, points: [...d.points, ip] } : d));
    }
  };

  const finish = async (selection) => {
    const b = bounds(selection);
    if (b.w * viewRef.current.s < 6 || b.h * viewRef.current.s < 6 || (selection.type === 'lasso' && selection.points.length < 3)) {
      clear(); // a plain click removes the current selection
      return;
    }
    setSel(selection);
    setClipError(null);
    try {
      const out = await renderClip(imgRef.current, selection, filter);
      setClip({ ...out, type: selection.type });
    } catch {
      setClip(null);
      setClipError('This image cannot be clipped in the browser. Use “Download image” instead.');
    }
  };

  const onPointerUp = (e) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (pointers.current.size === 0) {
      gesture.current = null;
      if (g && g.kind === 'zoom' && drawing) {
        const box = drawing;
        setDrawing(null);
        zoomToBox(box);
      } else if (g && (g.kind === 'rect' || g.kind === 'lasso') && drawing) {
        const done = drawing;
        setDrawing(null);
        finish(done);
      }
    } else if (g?.kind === 'pinch') {
      gesture.current = null; // lift one finger: stop pinching until both are down again
    }
  };

  // Box zoom: fit the dragged box to the view (a plain click is ignored)
  const zoomToBox = (b) => {
    const st = stageRef.current;
    const v = viewRef.current;
    if (!st || b.w * v.s < 8 || b.h * v.s < 8) return;
    const W = st.clientWidth;
    const H = st.clientHeight;
    const s = clamp(Math.min(W / b.w, H / b.h), fitRef.current * 0.5, MAX_SCALE);
    setView({ s, x: W / 2 - (b.x + b.w / 2) * s, y: H / 2 - (b.y + b.h / 2) * s });
  };

  // Camera: download what is in view now, at the image's full resolution
  const snapshot = async () => {
    const st = stageRef.current;
    if (!st || !nat) return;
    const v = viewRef.current;
    const x0 = clamp(-v.x / v.s, 0, nat.w);
    const y0 = clamp(-v.y / v.s, 0, nat.h);
    const x1 = clamp((st.clientWidth - v.x) / v.s, 0, nat.w);
    const y1 = clamp((st.clientHeight - v.y) / v.s, 0, nat.h);
    try {
      const out = await renderClip(imgRef.current, { type: 'rect', x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, filter);
      const href = URL.createObjectURL(out.blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = `${name.replace(/\.[a-z]+$/i, '')}_view_${out.bx}-${out.by}_${out.w}x${out.h}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 1000);
      setSnapMsg(`Saved the current view (${out.w.toLocaleString()} × ${out.h.toLocaleString()} px)`);
    } catch {
      setSnapMsg('This image cannot be saved from the browser. Use “Download image” instead.');
    }
    setTimeout(() => setSnapMsg(null), 2600);
  };

  const clear = () => {
    setSel(null);
    setClip(null);
    setClipError(null);
  };

  // Re-render the clip when brightness / contrast change
  useEffect(() => {
    if (!sel || !imgRef.current) return;
    const t = setTimeout(() => {
      renderClip(imgRef.current, sel, filter).then((out) => setClip({ ...out, type: sel.type }), () => {});
    }, 150);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const onKeyDown = (e) => {
    if (e.key === '+' || e.key === '=') zoomCenter(1.25);
    else if (e.key === '-' || e.key === '_') zoomCenter(0.8);
    else if (e.key === '0') fit();
    else if (e.key === 'Escape') {
      setDrawing(null);
      clear();
    } else return;
    e.preventDefault();
  };

  const shown = drawing || sel;
  const pct = Math.round(view.s * 100);
  const [, , HintIcon, hintTitle, hintText] = TOOLS.find(([id]) => id === tool);
  const cursor = tool === 'pan' ? (gesture.current?.kind === 'pan' ? 'grabbing' : 'grab') : 'crosshair';

  return (
    <div className="iv-wrap">
      <div ref={wrapRef} className={`iv${full ? ' is-full' : ''}`}>
        <div className="iv-modebar" role="toolbar" aria-label="Image tools">
          <div className="iv-group" role="group" aria-label="Save">
            <button type="button" className="iv-btn" title="Download the current view as PNG" aria-label="Download the current view as PNG" onClick={snapshot}><IconCamera /></button>
          </div>
          <div className="iv-group" role="group" aria-label="Tool">
            {TOOLS.map(([id, label, Icon]) => (
              <button key={id} type="button" className="iv-btn" aria-pressed={tool === id} title={label} aria-label={label} onClick={() => setTool(id)}>
                <Icon />
              </button>
            ))}
            {(sel || clip || clipError) && (
              <button type="button" className="iv-btn" title="Remove selection (Esc)" aria-label="Remove selection" onClick={clear}>
                <IconClose />
              </button>
            )}
          </div>
          <div className="iv-group" role="group" aria-label="Zoom">
            <button type="button" className="iv-btn" title="Zoom in (+)" aria-label="Zoom in" onClick={() => zoomCenter(1.25)}><IconPlus /></button>
            <button type="button" className="iv-btn" title="Zoom out (−)" aria-label="Zoom out" onClick={() => zoomCenter(0.8)}><IconMinus /></button>
            <button type="button" className="iv-btn" title="Reset: whole image (0 or double-click)" aria-label="Reset to whole image" onClick={fit}><IconHome /></button>
          </div>
          <div className="iv-group" role="group" aria-label="View">
            <button type="button" className="iv-btn" aria-pressed={adjust.open} title="Brightness and contrast" aria-label="Brightness and contrast" onClick={() => setAdjust((a) => ({ ...a, open: !a.open }))}>
              <IconSun />
            </button>
            {document.fullscreenEnabled && (
              <button type="button" className="iv-btn" aria-pressed={full} title="Full screen" aria-label="Full screen" onClick={toggleFull}>
                <IconExpand />
              </button>
            )}
          </div>
        </div>

        {adjust.open && (
          <div className="iv-adjust">
            <label>Brightness <input type="range" min="50" max="250" value={adjust.b} onChange={(e) => setAdjust((a) => ({ ...a, b: +e.target.value }))} /> <span>{adjust.b}%</span></label>
            <label>Contrast <input type="range" min="50" max="250" value={adjust.c} onChange={(e) => setAdjust((a) => ({ ...a, c: +e.target.value }))} /> <span>{adjust.c}%</span></label>
            <button type="button" className="iv-link" onClick={() => setAdjust((a) => ({ ...a, b: 100, c: 100 }))}>Reset</button>
          </div>
        )}

        <div className="iv-hintbar" role="status">
          <HintIcon width="20" height="20" />
          <span className="iv-hint-text">{snapMsg || (<><strong>{hintTitle}</strong>: {hintText}</>)}</span>
          <span className="iv-zoom" title="Zoom level (100% = the image's own pixels)">{pct}%</span>
        </div>

        <div
          ref={stageRef}
          className="iv-stage"
          style={{ cursor }}
          tabIndex={0}
          aria-label={`${alt}. Use the toolbar or + and − keys to zoom.`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          onDoubleClick={fit}
        >
          <img
            ref={imgRef}
            key={url}
            src={url}
            alt={alt}
            crossOrigin="anonymous"
            decoding="async"
            draggable={false}
            className="iv-img"
            style={{
              width: nat ? nat.w : undefined,
              transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`,
              filter,
              visibility: nat ? 'visible' : 'hidden',
            }}
            onLoad={(e) => {
              setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight });
              onLoad?.();
            }}
            onError={onError}
          />
          {nat && shown && (
            <svg className="iv-overlay" aria-hidden>
              <g transform={`translate(${view.x} ${view.y}) scale(${view.s})`}>
                {(shown.zoom ? ['iv-zoombox'] : ['iv-sel-halo', 'iv-sel']).map((cls) =>
                  shown.type === 'rect' ? (
                    <rect key={cls} x={shown.x} y={shown.y} width={shown.w} height={shown.h} className={cls} vectorEffect="non-scaling-stroke" />
                  ) : (
                    <polygon key={cls} points={shown.points.map((p) => p.join(',')).join(' ')} className={cls} vectorEffect="non-scaling-stroke" />
                  ),
                )}
              </g>
            </svg>
          )}
        </div>

        {/* Inside .iv so the clip result also shows in full screen */}
        {clipError && <p className="iv-error" role="alert">{clipError}</p>}
        {clip && <ClipResult clip={clip} name={name} onClear={clear} />}
      </div>
    </div>
  );
}
