// Client-side navigation for the SPA: change the URL without a reload and let
// AppComponent (listening to popstate) switch the view.
export type View = 'desktop' | 'store' | 'vpm';

export function viewFromPath(path: string): View {
  const p = path.replace(/\/+$/, '');
  return p === '/store' ? 'store' : p === '/vpm' ? 'vpm' : 'desktop';
}

export function navigate(path: string): void {
  if (location.pathname + location.hash === path) return;
  history.pushState(null, '', path);
  dispatchEvent(new PopStateEvent('popstate'));
}
