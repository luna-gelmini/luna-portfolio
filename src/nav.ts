export type View = 'desktop' | 'store' | 'vpm' | 'notfound';

export function viewFromPath(path: string): View {
  const p = path.replace(/\/+$/, '');
  if (p === '' || p === '/index.html') return 'desktop';
  return p === '/store' ? 'store' : p === '/vpm' ? 'vpm' : 'notfound';
}

export function navigate(path: string): void {
  if (location.pathname + location.hash === path) return;
  history.pushState(null, '', path);
  dispatchEvent(new PopStateEvent('popstate'));
}
