import { useState } from 'react';

// Small, dependency-free chart pieces shared by the dataset statistics (Data page) and the
// visitor statistics page. Single-series charts: one color (--chart), no legend; "unknown"
// groups use a light neutral; every chart has a table view and hover tooltips.

export const fmt = (n) => Number(n).toLocaleString('en-US');
export const pct = (n, total) => (total ? `${((100 * n) / total).toFixed(1)}%` : '—');

export function TableView({ rows, head, valueHead, total }) {
  return (
    <table className="chart-table">
      <thead>
        <tr>
          <th scope="col">{head}</th>
          <th scope="col">{valueHead}</th>
          {total != null && <th scope="col">Share</th>}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key}>
            <th scope="row">{r.label ?? r.key}</th>
            <td>{fmt(r.n)}</td>
            {total != null && <td>{pct(r.n, total)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ChartCard({ title, sub, table, extra, children, className = '' }) {
  const [asTable, setAsTable] = useState(false);
  return (
    <section className={`card chart-card ${className}`}>
      <header className="chart-head">
        <div>
          <h2 className="chart-title">{title}</h2>
          {sub && <p className="chart-sub">{sub}</p>}
        </div>
        <div className="chart-head-actions">
          {extra}
          {table && (
            <button type="button" className="chart-view-btn" aria-pressed={asTable} onClick={() => setAsTable((t) => !t)}>
              {asTable ? 'Chart' : 'Table'}
            </button>
          )}
        </div>
      </header>
      {asTable && table ? table : children}
    </section>
  );
}

// Horizontal bars. rows: [{ key, label?, n, unknown? }]. With onPick, each bar is a button.
export function BarList({ rows, total, unit, onPick, pickHint }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  if (!rows.length) return <p className="chart-empty">No data for this period.</p>;
  return (
    <ul className="bars">
      {rows.map((r) => {
        const name = r.label ?? r.key;
        const body = (
          <>
            <span className="bar-label" title={name}>{name}</span>
            <span className="bar-track">
              <span className="bar" style={{ width: `${(100 * r.n) / max}%` }} />
              <span className="bar-value">{fmt(r.n)}</span>
            </span>
            <span className="tip" role="tooltip">
              <strong>{name}</strong> {fmt(r.n)} {unit}{total ? ` · ${pct(r.n, total)}` : ''}
              {onPick && pickHint && <em>{pickHint}</em>}
            </span>
          </>
        );
        const cls = `bar-row${r.unknown ? ' is-unknown' : ''}`;
        return (
          <li key={r.key}>
            {onPick ? (
              <button
                type="button"
                className={cls}
                onClick={() => onPick(r)}
                aria-label={`${name}: ${fmt(r.n)} ${unit}${total ? ` (${pct(r.n, total)})` : ''}. ${pickHint || ''}`}
              >
                {body}
              </button>
            ) : (
              <div className={cls} tabIndex={0} aria-label={`${name}: ${fmt(r.n)} ${unit}`}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// Vertical columns (histogram or time series). cols: [{ key, label, tick?, n }].
// The tallest and the last column carry their value; ticks are shown where `tick` is set.
export function Columns({ cols, unit, total, height = 180, labelLast = false }) {
  const max = Math.max(1, ...cols.map((c) => c.n));
  const maxIdx = cols.findIndex((c) => c.n === max);
  return (
    <div className="hist" style={{ '--cols': cols.length, height }}>
      {cols.map((c, i) => (
        <div className="hist-col" key={c.key} tabIndex={0} aria-label={`${c.label}: ${fmt(c.n)} ${unit}`}>
          <span className="hist-bar" style={{ height: `${(100 * c.n) / max}%` }}>
            {(i === maxIdx || (labelLast && i === cols.length - 1 && c.n > 0)) && (
              <span className="hist-cap">{fmt(c.n)}</span>
            )}
          </span>
          <span className="tip" role="tooltip">
            <strong>{c.label}</strong> {fmt(c.n)} {unit}{total ? ` · ${pct(c.n, total)}` : ''}
          </span>
          {c.tick && <span className="hist-tick">{c.tick}</span>}
        </div>
      ))}
    </div>
  );
}
