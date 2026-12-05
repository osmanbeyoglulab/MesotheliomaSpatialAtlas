import { useEffect, useState } from 'react';
import { ANALYTICS } from './config.js';
import { useFeature } from './features.js';

const code = ANALYTICS.goatcounter.trim();
const endpoint = code ? `https://${code}.goatcounter.com` : '';
let loading = null;

function loadScript() {
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://gc.zgo.at/count.js';
      s.dataset.goatcounter = `${endpoint}/count`;
      // Count manually so each hash route (#about, #data, …) is a page view of its own.
      s.dataset.goatcounterSettings = JSON.stringify({ no_onload: true });
      s.onload = () => resolve(window.goatcounter);
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  return loading;
}

export const analyticsConfigured = Boolean(code);
export const dashboardUrl = endpoint;

// Records a page view for the current route. Approved: counting is always on once a code is set
// (independent of the "visits" proposal, which only covers the public Site visitors page and the
// footer counter). View the numbers in the GoatCounter dashboard (sign in): dashboardUrl.
export function usePageView(page) {
  useEffect(() => {
    if (!code) return;
    // Skip the local dev server so testing does not inflate the counts.
    if (['localhost', '127.0.0.1'].includes(window.location.hostname)) return;
    loadScript()
      .then((gc) => gc?.count({ path: `/${page}`, title: document.title }))
      .catch(() => {});
  }, [page]);
}

// Public visit count, from GoatCounter's counter API ("TOTAL" = whole site).
// Returns { count: '1,234' } once loaded, or null.
export function useVisitCount(path = 'TOTAL') {
  const on = useFeature('visits');
  const [count, setCount] = useState(null);
  useEffect(() => {
    if (!on || !code) return;
    let alive = true;
    fetch(`${endpoint}/counter/${encodeURIComponent(path)}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && d && setCount(d.count))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [on, path]);
  return on ? { count, configured: Boolean(code) } : null;
}
