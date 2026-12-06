import { useEffect, useState } from 'react';

// Proposed features, each behind its own switch so they can be reviewed and approved one by one.
// `approved: true` means the feature is part of the site. `approved: false` means it is a proposal:
// it is ON while previewing locally (npm run dev, or any URL with ?review) so it can be tried, and
// OFF in a normal production build. The "Review new features" panel switches each one on or off.
// After you approve a feature, set approved: true here (or remove the flag and its checks).
export const FEATURES = [
  {
    id: 'visits',
    title: 'Public visitor statistics page',
    summary:
      'Visits are already counted (approved; view them in the private GoatCounter dashboard). This proposal adds a public “Site visitors” page that charts visits per day, week and month, plus top pages, referrers, countries, browsers and devices, and a visit counter in the footer.',
    setup:
      'Needs a GoatCounter API key stored as a GitHub secret; until then the page shows clearly labeled sample data. Steps: README → “Visitor statistics”.',
    approved: true, // approved Dec 5, 2026
  },
  {
    id: 'stats',
    title: 'Data statistics tab',
    summary:
      'A “Statistics” tab on the Data page, next to the image browser: charts of the cores selected by the filters (institute, case type, subtype, grade, age, exposure and more, plus cell-count and survival distributions). Clicking a bar narrows the filters and shows those cores.',
    approved: false,
  },
  {
    id: 'dataTools',
    title: 'Data browser tools',
    summary:
      'Shareable links that keep the current filters, a “Download table (CSV)” button for the filtered cores, and ← / → keys to step through cores.',
    approved: false,
  },
  {
    id: 'viewer',
    title: 'Interactive image viewer',
    summary:
      'On the Data page: zoom (scroll, pinch, + / −) and drag to pan; clip a region with a rectangle or a freehand outline and download it as a full-resolution PNG or copy it; brightness and contrast sliders (applied to clips too); full screen.',
    approved: false,
  },
  {
    id: 'homeV2',
    title: 'Redesigned home page and menus',
    summary:
      'A calmer, more “journal resource” home page: the key numbers sit in a clean row under the headline (no floating strip), three cards say what you can do (browse the data, the imaging panels, cite the atlas), the About text is split into short paragraphs with an “At a glance” summary, and the paper is shown as a proper citation with DOI. Menus: Home · Data · Citation · Contact at the top; the footer no longer repeats the top menu (it keeps only Publication and Lab links) and no longer links the Site visitors page (still reachable at #visitors). Switch off to compare with the current page.',
    approved: false,
  },
  {
    id: 'citeFormats',
    title: 'More citation formats',
    summary: 'Adds BibTeX and RIS (for EndNote, Zotero, Mendeley) next to APA and MLA on the Citation page.',
    approved: false,
  },
];

const KEY = 'meso-feature-review';
// Review mode: local dev server, or ?review in the URL (e.g. on a staging copy).
export const REVIEW = import.meta.env.DEV || new URLSearchParams(window.location.search).has('review');
const listeners = new Set();

function readOverrides() {
  try {
    return JSON.parse(window.localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

let overrides = readOverrides();

export function isOn(id) {
  const f = FEATURES.find((x) => x.id === id);
  if (!f) return false;
  if (REVIEW && id in overrides) return overrides[id];
  return f.approved || REVIEW;
}

export function setFeature(id, on) {
  overrides = { ...overrides, [id]: on };
  window.localStorage.setItem(KEY, JSON.stringify(overrides));
  listeners.forEach((l) => l());
}

export function resetFeatures() {
  overrides = {};
  window.localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}

// React hook: re-renders when any feature switch changes.
export function useFeature(id) {
  const [, tick] = useState(0);
  useEffect(() => {
    const l = () => tick((n) => n + 1);
    listeners.add(l);
    return () => listeners.delete(l);
  }, []);
  return isOn(id);
}
