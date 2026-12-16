// Proposed features, each behind its own switch so they can be reviewed and approved one by one.
// `approved: true` means the feature is part of the site. `approved: false` means it is a proposal:
// it is ON while previewing locally (npm run dev, or any URL with ?review) so it can be tried, and
// OFF in a normal production build.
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
    approved: true, // approved Dec 15, 2026
  },
  {
    id: 'dataTools',
    title: 'Data browser tools',
    summary:
      'Shareable links that keep the current filters, a “Download table (CSV)” button for the filtered cores, and ← / → keys to step through cores.',
    approved: true, // approved Dec 15, 2026
  },
  {
    id: 'viewer',
    title: 'Interactive image viewer',
    summary:
      'On the Data page: zoom (scroll, pinch, + / −) and drag to pan; clip a region with a rectangle or a freehand outline and download it as a full-resolution PNG or copy it; brightness and contrast sliders (applied to clips too); full screen.',
    approved: true, // approved Dec 15, 2026
  },
  {
    id: 'citeFormats',
    title: 'More citation formats',
    summary: 'Adds BibTeX and RIS (for EndNote, Zotero, Mendeley) next to APA and MLA on the Citation page.',
    approved: true, // approved Dec 15, 2026
  },
];

// Review mode: local dev server, or ?review in the URL. All features are approved now, so this
// only matters for unapproved features (none at the moment) and for sample data on the
// Site visitors page.
export const REVIEW = import.meta.env.DEV || new URLSearchParams(window.location.search).has('review');

// The review panel that switched features on and off is gone; forget any choices it saved.
try {
  window.localStorage.removeItem('meso-feature-review');
} catch {
  /* storage blocked: nothing to forget */
}

export function isOn(id) {
  const f = FEATURES.find((x) => x.id === id);
  return !!f && (f.approved || REVIEW);
}

// React hook kept for the pages that use it; feature switches no longer change at run time.
export function useFeature(id) {
  return isOn(id);
}
