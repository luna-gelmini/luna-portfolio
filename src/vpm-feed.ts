import { VPM_URL } from './data/portfolio.data';

export interface VpmPackage {
  id: string;
  name: string;
  version: string;
  description: string;
  repo: string;
  deps: string[];
}

function newer(a: string, b: string): boolean {
  const pa = a.split(/[.-]/).map(n => parseInt(n, 10) || 0);
  const pb = b.split(/[.-]/).map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) > (pb[i] ?? 0);
  }
  return false;
}

// Names shown on the site, so a rename shows up before the next release of the package.
const NAMES: Record<string, string> = {
  'dev.ladyluh.questkit': 'QuestKit',
  'dev.ladyluh.ps1ify': 'AvatarPSXify',
  'dev.ladyluh.source2vrchat': 'Source2VRChat',
  'dev.ladyluh.visememaker': 'Visemix',
};

// Latest version of every package in the VCC listing.
export async function loadVpm(): Promise<VpmPackage[]> {
  const res = await fetch(VPM_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error('request failed (' + res.status + ')');
  const json = await res.json();
  return Object.entries<any>(json.packages ?? {}).map(([id, p]) => {
    const versions = Object.keys(p.versions ?? {});
    const latest = versions.reduce((best, v) => (newer(v, best) ? v : best), versions[0]);
    const m = p.versions[latest];
    const repo = (m.url ?? '').split('/releases/')[0];
    return {
      id,
      name: NAMES[id] ?? m.displayName ?? id,
      version: latest,
      description: m.description ?? '',
      repo,
      deps: Object.keys(m.vpmDependencies ?? {}).filter(d => d.startsWith('dev.ladyluh.')),
    };
  });
}
