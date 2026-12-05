import { useMemo } from 'react';
import { FILTERS } from '../config.js';
import { BarList, ChartCard, Columns, TableView, fmt, pct } from './charts.jsx';

// "Statistics" tab of the Data page: charts of the cores selected by the current filters.
// Clicking a bar adds that value as a filter and returns to the image browser.

const UNKNOWN = new Set(['Unknown', 'Not Specified', 'Not specified']);
const ORDERED = new Set(['DiagnosisAge', 'Grade']); // natural order; the rest sort by count
const AGE_ORDER = ['31-40', '41-50', '51-60', '61-70', '71-80', '81-90'];

const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
// Survival is recorded in months, or "Unknown" for a few cores.
const survival = (cores) => cores.map((c) => Number(c.SurvivalPeriod)).filter((v) => Number.isFinite(v));

function distribution(cores, field, options) {
  const counts = new Map();
  cores.forEach((c) => counts.set(c[field], (counts.get(c[field]) || 0) + 1));
  let order = field === 'DiagnosisAge' ? AGE_ORDER : options.filter((o) => o !== 'All');
  order = [...order, ...[...counts.keys()].filter((k) => !order.includes(k))];
  const rows = order.filter((k) => counts.get(k)).map((k) => ({ key: k, n: counts.get(k), unknown: UNKNOWN.has(k) }));
  if (!ORDERED.has(field)) rows.sort((a, b) => b.n - a.n);
  return [...rows.filter((r) => !r.unknown), ...rows.filter((r) => r.unknown)];
}

function histogram(values, step, unit) {
  if (!values.length) return [];
  const n = Math.floor(Math.max(...values) / step) + 1;
  const bins = Array.from({ length: n }, (_, i) => ({ lo: i * step, n: 0 }));
  values.forEach((v) => bins[Math.floor(v / step)].n++);
  const every = Math.ceil(bins.length / 6);
  return bins.map((b, i) => ({
    key: String(b.lo),
    label: `${fmt(b.lo)}–${fmt(b.lo + step - 1)} ${unit}`,
    tick: i % every === 0 ? fmt(b.lo) : null,
    n: b.n,
  }));
}

function Histogram({ title, sub, cols, unit, total }) {
  return (
    <ChartCard
      title={title}
      sub={sub}
      table={<TableView rows={cols} head={`Range (${unit})`} valueHead="Cores" total={total} />}
    >
      {cols.length ? (
        <>
          <Columns cols={cols} unit="cores" total={total} />
          <div className="hist-axis">{unit}</div>
        </>
      ) : (
        <p className="chart-empty">No data for the current selection.</p>
      )}
    </ChartCard>
  );
}

export default function DatasetStats({ list, total, filters, onFilter }) {
  const summary = useMemo(() => {
    const malignant = list.filter((c) => c.Classification === 'Malignant').length;
    const cells = median(list.map((c) => c.n1));
    const surv = median(survival(list));
    return [
      [`${fmt(list.length)}`, list.length === total ? 'TMA cores' : `of ${total} cores selected`],
      [list.length ? pct(malignant, list.length) : '—', 'Malignant cores'],
      [cells == null ? '—' : fmt(cells), 'Median cells per core (Panel-Marker)'],
      [surv == null ? '—' : `${surv} mo`, 'Median survival period'],
    ];
  }, [list, total]);

  const unknownSurvival = list.length - survival(list).length;

  return (
    <div className="dataset-stats">
      <dl className="stats stats-summary">
        {summary.map(([n, l]) => (
          <div className="stat" key={l}><dt>{l}</dt><dd>{n}</dd></div>
        ))}
      </dl>

      {list.length === 0 ? (
        <div className="card notice">No core matches the current filters.</div>
      ) : (
        <div className="chart-grid">
          {FILTERS.map(([field, label, options]) => {
            const rows = distribution(list, field, options);
            const fixed = filters[field] !== 'All';
            return (
              <ChartCard
                key={field}
                title={label}
                sub={fixed ? `Filtered to “${filters[field]}”` : 'Cores per group · click a bar to filter and view those cores'}
                table={<TableView rows={rows} head={label} valueHead="Cores" total={list.length} />}
              >
                <BarList
                  rows={rows}
                  total={list.length}
                  unit="cores"
                  onPick={fixed ? null : (r) => onFilter(field, r.key)}
                  pickHint="Click to filter and view these cores →"
                />
              </ChartCard>
            );
          })}
          <Histogram
            title="Cells per core"
            sub="Panel-Marker cell count per core"
            cols={histogram(list.map((c) => c.n1), 500, 'cells')}
            unit="cells"
            total={list.length}
          />
          <Histogram
            title="Survival period"
            sub={`Months, grouped by year${unknownSurvival ? ` · ${unknownSurvival} cores with unknown survival not shown` : ''}`}
            cols={histogram(survival(list), 12, 'months')}
            unit="months"
            total={list.length}
          />
        </div>
      )}
    </div>
  );
}
