import { useEffect, useState } from 'react';

let cache = null;
let pending = null;

function load() {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = fetch(`${import.meta.env.BASE_URL}cores.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d) => (cache = d))
      .catch((e) => {
        pending = null;
        throw e;
      });
  }
  return pending;
}

// Loads the 315-core metadata table (public/cores.json) once and shares it.
export function useCores() {
  const [state, setState] = useState({ cores: cache, error: null });
  useEffect(() => {
    if (cache) return;
    let alive = true;
    load().then(
      (cores) => alive && setState({ cores, error: null }),
      (error) => alive && setState({ cores: null, error }),
    );
    return () => {
      alive = false;
    };
  }, []);
  return state;
}
