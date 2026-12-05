import { useEffect, useMemo, useState } from 'react';
import { REVIEW } from '../features.js';
import { BarList, ChartCard, Columns, TableView, fmt } from '../components/charts.jsx';
import { IconExternal } from '../components/Icons.jsx';

// "Site visitors" page. Reads public/visitor-stats.json, written daily by
// scripts/fetch-visitor-stats.mjs in the deploy workflow (GoatCounter API).
// While reviewing (local dev or ?review) and before real data exists, it shows generated
// sample data with a clear "sample" banner, so the charts can be judged.

const DAY = 86400000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const parseDay = (s) => new Date(`${s}T00:00:00Z`);
const isoDay = (d) => d.toISOString().slice(0, 10);
const shortDate = (d) => `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
const longDate = (d) => `${shortDate(d)}, ${d.getUTCFullYear()}`;

/* ---------- sample data (review only) ---------- */
function sampleData() {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const daily = [];
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today.getTime() - i * DAY);
    const trend = 18 + (364 - i) * 0.05;
    const weekday = [0.55, 1.1, 1.2, 1.15, 1.1, 0.95, 0.5][d.getUTCDay()];
    const spike = rnd() > 0.985 ? 3 + rnd() * 3 : 1;
    daily.push({ day: isoDay(d), n: Math.round(trend * weekday * spike * (0.75 + rnd() * 0.5)) });
  }
  const l = (pairs) => pairs.map(([name, n]) => ({ name, n }));
  return {
    sample: true,
    generated: new Date().toISOString(),
    totalAllTime: daily.reduce((a, b) => a + b.n, 0) + 4210,
    daily,
    period: { days: 30 },
    pages: l([['About (/about)', 412], ['Data browser (/data)', 365], ['Citation (/citation)', 88], ['Contact (/contact)', 41]]),
    referrers: l([['google.com', 214], ['scholar.google.com', 96], ['aacrjournals.org', 71], ['github.com', 38], ['(direct)', 180], ['x.com', 17]]),
    countries: l([['United States', 402], ['China', 61], ['Germany', 38], ['United Kingdom', 35], ['Japan', 22], ['Italy', 19], ['India', 17]]),
    browsers: l([['Chrome', 498], ['Safari', 151], ['Edge', 72], ['Firefox', 59]]),
    systems: l([['Windows', 352], ['macOS', 268], ['iOS', 82], ['Android', 49], ['Linux', 31]]),
    screens: l([['Computer monitors', 652], ['Phones', 103], ['Tablets', 27]]),
  };
}

/* ---------- aggregation ---------- */
function byWeek(daily) {
  const weeks = new Map();
  daily.forEach(({ day, n }) => {
    const d = parseDay(day);
    const monday = new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * DAY);
    const k = isoDay(monday);
    weeks.set(k, (weeks.get(k) || 0) + n);
  });
  return [...weeks].sort(([a], [b]) => a.localeCompare(b));
}
function byMonth(daily) {
  const months = new Map();
  daily.forEach(({ day, n }) => months.set(day.slice(0, 7), (months.get(day.slice(0, 7)) || 0) + n));
  return [...months].sort(([a], [b]) => a.localeCompare(b));
}

// The current week / month is still in progress: say so in its label.
function series(daily, unit) {
  const cols = seriesRaw(daily, unit);
  if (unit !== 'day' && cols.length) cols[cols.length - 1].label += ' (so far)';
  return cols;
}

function seriesRaw(daily, unit) {
  if (unit === 'day') {
    const rows = daily.slice(-90);
    const every = Math.ceil(rows.length / 6);
    return rows.map((r, i) => {
      const d = parseDay(r.day);
      return { key: r.day, label: longDate(d), tick: i % every === 0 ? shortDate(d) : null, n: r.n };
    });
  }
  if (unit === 'week') {
    const rows = byWeek(daily).slice(-26);
    const every = Math.ceil(rows.length / 6);
    return rows.map(([k, n], i) => {
      const d = parseDay(k);
      return { key: k, label: `Week of ${longDate(d)}`, tick: i % every === 0 ? shortDate(d) : null, n };
    });
  }
  const rows = byMonth(daily).slice(-12);
  return rows.map(([k, n], i) => {
    const [y, m] = k.split('-').map(Number);
    const name = MONTHS[m - 1];
    return { key: k, label: `${name} ${y}`, tick: i % 2 === 0 || rows.length <= 8 ? (m === 1 || i === 0 ? `${name} ’${String(y).slice(2)}` : name) : null, n };
  });
}

const sumLast = (daily, days, skip = 0) =>
  daily.slice(Math.max(0, daily.length - days - skip), daily.length - skip).reduce((a, b) => a + b.n, 0);

function Change({ now, before }) {
  if (!before) return null;
  const ch = Math.round((100 * (now - before)) / before);
  return (
    <span className={`delta ${ch >= 0 ? 'up' : 'down'}`} title="Compared with the 30 days before">
      {ch >= 0 ? '▲' : '▼'} {Math.abs(ch)}% vs previous 30 days
    </span>
  );
}

function Breakdown({ title, rows, total, head }) {
  const list = rows.map((r) => ({ key: r.name, n: r.n, unknown: /^\(?(unknown|direct)\)?$/i.test(r.name) }));
  return (
    <ChartCard title={title} sub="Last 30 days" table={<TableView rows={list} head={head} valueHead="Visits" total={total} />}>
      <BarList rows={list} total={total} unit="visits" />
    </ChartCard>
  );
}

export default function Visitors() {
  const [state, setState] = useState({ data: null, missing: false });
  const [unit, setUnit] = useState('week');

  useEffect(() => {
    let alive = true;
    fetch(`${import.meta.env.BASE_URL}visitor-stats.json`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => alive && setState({ data, missing: false }))
      .catch(() => alive && setState({ data: REVIEW ? sampleData() : null, missing: true }));
    return () => {
      alive = false;
    };
  }, []);

  const { data, missing } = state;
  const cols = useMemo(() => (data ? series(data.daily, unit) : []), [data, unit]);

  if (!data) {
    return (
      <div className="container section">
        <header className="page-head"><h1>Site visitors</h1></header>
        <div className="card notice" role="status">
          {missing ? 'Visitor statistics are not available yet. They are updated once a day.' : (<><div className="spinner inline" /> Loading…</>)}
        </div>
      </div>
    );
  }

  const last7 = sumLast(data.daily, 7);
  const last30 = sumLast(data.daily, 30);
  const prev30 = sumLast(data.daily, 30, 30);
  const last365 = sumLast(data.daily, 365);
  const period30 = data.pages.reduce((a, b) => a + b.n, 0) || last30;
  const unitLabel = { day: 'Daily · last 90 days', week: 'Weekly · last 26 weeks', month: 'Monthly · last 12 months' }[unit];

  return (
    <div className="container section visitors-page">
      <header className="page-head">
        <h1>Site visitors</h1>
        <p className="page-sub">
          How many people use the Mesothelioma Spatial Atlas, and how they find it. Counted with GoatCounter: no cookies and
          no personal data. Updated daily{data.generated ? ` · last update ${longDate(new Date(data.generated))}` : ''}.
        </p>
      </header>

      {data.sample && (
        <div className="sample-banner" role="note">
          <strong>Sample data, not real visits.</strong> This preview uses generated numbers so the charts can be reviewed.
          Real statistics appear once GoatCounter is set up (README → “Visitor statistics”). Visitors to the live site never
          see sample data.
        </div>
      )}

      <dl className="stats stats-summary">
        <div className="stat"><dt>Visits, last 7 days</dt><dd>{fmt(last7)}</dd></div>
        <div className="stat">
          <dt>Visits, last 30 days <Change now={last30} before={prev30} /></dt>
          <dd>{fmt(last30)}</dd>
        </div>
        <div className="stat"><dt>Visits, last 12 months</dt><dd>{fmt(last365)}</dd></div>
        <div className="stat"><dt>Visits since launch</dt><dd>{data.totalAllTime != null ? fmt(data.totalAllTime) : '—'}</dd></div>
      </dl>

      <ChartCard
        className="trend-card"
        title="Visits over time"
        sub={unitLabel}
        extra={
          <div className="seg" role="group" aria-label="Group visits by">
            {[['day', 'Day'], ['week', 'Week'], ['month', 'Month']].map(([id, label]) => (
              <button key={id} type="button" aria-pressed={unit === id} onClick={() => setUnit(id)}>{label}</button>
            ))}
          </div>
        }
        table={<TableView rows={[...cols].reverse()} head={unit === 'day' ? 'Day' : unit === 'week' ? 'Week' : 'Month'} valueHead="Visits" />}
      >
        <Columns cols={cols} unit="visits" height={220} labelLast />
        <div className="hist-axis">{unit === 'day' ? 'day' : unit === 'week' ? 'week starting' : 'month'}</div>
      </ChartCard>

      <div className="chart-grid">
        <Breakdown title="Most visited pages" rows={data.pages} total={period30} head="Page" />
        <Breakdown title="Where visitors come from" rows={data.referrers} total={period30} head="Referrer" />
        <Breakdown title="Countries" rows={data.countries} total={period30} head="Country" />
        <Breakdown title="Browsers" rows={data.browsers} total={period30} head="Browser" />
        <Breakdown title="Operating systems" rows={data.systems} total={period30} head="System" />
        <Breakdown title="Screen sizes" rows={data.screens} total={period30} head="Screen" />
      </div>

      {data.source && !data.sample && (
        <p className="stats-foot">
          <a className="text-link" href={data.source} target="_blank" rel="noopener">
            Full dashboard on GoatCounter <IconExternal width="16" height="16" />
          </a>
        </p>
      )}
    </div>
  );
}
