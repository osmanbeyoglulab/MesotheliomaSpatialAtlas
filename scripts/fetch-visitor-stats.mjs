#!/usr/bin/env node
// Fetches visitor statistics from GoatCounter's API and writes them to public/visitor-stats.json,
// which the "Site visitors" page reads. Runs in GitHub Actions before each build (daily and on
// every push), so the API key stays in GitHub's secret store and never reaches the browser.
//
// Environment:
//   GOATCOUNTER_CODE   site code, e.g. "meso-atlas" (dashboard: https://meso-atlas.goatcounter.com)
//   GOATCOUNTER_TOKEN  API key (GoatCounter → your user menu → API → "Read statistics")
// With either missing, it does nothing and exits successfully, so builds never fail because of it.
//
// API reference: https://www.goatcounter.com/help/api (rate limit: 4 requests per second).

import { writeFile } from 'node:fs/promises';

// In GitHub Actions, also show messages as annotations on the run's summary page (readable without
// opening the log). Locally they are printed as usual.
const note = (msg) => console.log(process.env.GITHUB_ACTIONS ? `::warning title=visitor-stats::${msg}` : `visitor-stats: ${msg}`);

const code = (process.env.GOATCOUNTER_CODE || '').trim();
const token = (process.env.GOATCOUNTER_TOKEN || '').trim();
const OUT = new URL('../public/visitor-stats.json', import.meta.url);

if (!code || !token) {
  note('GOATCOUNTER_CODE / GOATCOUNTER_TOKEN not set; skipping.');
  process.exit(0);
}

const API = `https://${code}.goatcounter.com/api/v0`;
const DAY = 86400000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hour = (d) => new Date(Math.floor(d.getTime() / 3600000) * 3600000).toISOString().replace('.000Z', 'Z');

async function get(path, params = {}) {
  const url = `${API}${path}?${new URLSearchParams(params)}`;
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } });
    if (r.ok) {
      await sleep(300); // stay well under 4 requests/second
      return r.json();
    }
    // GoatCounter sometimes answers 404 "not found" for a date range even when it has visits (the
    // same request can succeed a moment later), and for ranges with no visits at all. Retry twice,
    // then count it as no visits.
    if (r.status === 404) {
      if (attempt < 3) {
        await sleep(1500 * attempt);
        continue;
      }
      note(`404 for ${path} ${params.start || ''}..${params.end || ''} after 3 tries; counted as no visits.`);
      await sleep(300);
      return {};
    }
    if (r.status === 429 && attempt < 5) {
      await sleep(1000 * (Number(r.headers.get('X-Rate-Limit-Reset')) || attempt));
      continue;
    }
    throw new Error(`${r.status} ${r.statusText} for ${path}: ${(await r.text()).slice(0, 300)}`);
  }
}

// Counting started on this day; never ask GoatCounter about earlier dates (it can answer 404 for them).
const FIRST_DAY = '2026-12-05T00:00:00Z';
const now = new Date();
const end = hour(now);
const since = (days) => hour(new Date(now.getTime() - days * DAY));

// Visits per day for the last 365 days, fetched in ~3-month windows.
async function daily() {
  const byDay = new Map();
  // Windows start and end at midnight UTC so no day is split between two requests.
  const midnight = (days) => {
    const d = new Date(now.getTime() - days * DAY);
    d.setUTCHours(0, 0, 0, 0);
    return hour(d);
  };
  for (let back = 365; back > 0; back -= 92) {
    const stop = back - 92 > 0 ? midnight(back - 92) : end;
    if (stop <= FIRST_DAY) continue;
    const start = midnight(back) < FIRST_DAY ? FIRST_DAY : midnight(back);
    const res = await get('/stats/total', { start, end: stop });
    for (const s of res.stats || []) byDay.set(s.day, (byDay.get(s.day) || 0) + (s.daily || 0));
  }
  return [...byDay].sort(([a], [b]) => a.localeCompare(b)).map(([day, n]) => ({ day, n }));
}

const list = (rows, key = 'name') => (rows || []).map((r) => ({ name: r[key] || '(unknown)', n: r.count || 0 }));

async function main() {
  const start30 = since(30) < FIRST_DAY ? FIRST_DAY : since(30);
  let [days, allTime, hits] = [await daily(), await get('/stats/total', { start: FIRST_DAY, end }), await get('/stats/hits', { start: start30, end, limit: 15 })];
  // The all-time request also lists visits per day; use it if the per-day requests came back empty.
  if (!days.some((d) => d.n) && allTime.stats?.length) {
    days = allTime.stats.map((s) => ({ day: s.day, n: s.daily || 0 })).slice(-365);
  }
  const breakdown = {};
  for (const page of ['toprefs', 'locations', 'browsers', 'systems', 'sizes']) {
    breakdown[page] = list((await get(`/stats/${page}`, { start: start30, end, limit: 10 })).stats);
  }
  const out = {
    generated: now.toISOString(),
    source: `https://${code}.goatcounter.com`,
    totalAllTime: allTime.total ?? null,
    daily: days,
    period: { days: 30, start: start30, end },
    pages: (hits.hits || []).filter((h) => !h.event).map((h) => ({ name: h.title ? `${h.title} (${h.path})` : h.path, n: h.count || 0 })),
    referrers: breakdown.toprefs,
    countries: breakdown.locations,
    browsers: breakdown.browsers,
    systems: breakdown.systems,
    screens: breakdown.sizes,
  };
  await writeFile(OUT, JSON.stringify(out, null, 1));
  note(`wrote ${days.length} days, ${out.pages.length} pages, all-time total ${out.totalAllTime}.`);
}

main().catch((e) => {
  // Never fail the site build because of statistics; the page falls back to "not available yet".
  note(e.message);
  process.exit(0);
});
