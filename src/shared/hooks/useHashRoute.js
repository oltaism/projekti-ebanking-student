// Very small hash-based navigation (no routing library needed).
// "#/accounts/acc-current?tab=details" ->
//   { path: "accounts", params: ["acc-current"], query: { tab: "details" } }

import { useEffect, useState } from 'react';

function parseHash(hash) {
  const clean = hash.replace(/^#\/?/, '');
  const [pathPart, queryPart = ''] = clean.split('?');
  const segments = pathPart.split('/').filter(Boolean).map(decodeURIComponent);
  const query = Object.fromEntries(new URLSearchParams(queryPart));
  return { path: segments[0] || '', params: segments.slice(1), query };
}

export function useHashRoute(defaultPath) {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));

  useEffect(() => {
    function handleHashChange() {
      setRoute(parseHash(window.location.hash));
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  /** navigate("transfer") or navigate("accounts/acc-current") */
  function navigate(to) {
    const target = '#/' + to.replace(/^#?\/?/, '');
    if (window.location.hash === target) return;
    window.location.hash = target;
  }

  function goBack(fallback = defaultPath) {
    if (window.history.length > 1) window.history.back();
    else navigate(fallback);
  }

  return { route: { ...route, path: route.path || defaultPath }, navigate, goBack };
}
