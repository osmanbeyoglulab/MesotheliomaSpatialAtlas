import { useEffect, useState } from 'react';

export const ROUTES = ['about', 'data', 'stats', 'contact', 'citation', 'visitors'];

// Hash routing compatible with the original site's links:
//   #about, #data, #data?core=MESO_TMA4_img_0&image=CD8  (also accepts #/data)
export function parseHash(hash = window.location.hash) {
  const raw = hash.replace(/^#\/?/, '');
  const [page, query = ''] = raw.split('?');
  return { page: ROUTES.includes(page) ? page : 'about', params: new URLSearchParams(query) };
}

export function useHashRoute() {
  const [route, setRoute] = useState(() => parseHash());
  useEffect(() => {
    const onChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
