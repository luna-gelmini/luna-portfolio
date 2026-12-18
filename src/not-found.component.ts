import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal } from '@angular/core';
import { navigate } from './nav';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`:host {display:block}`],
  template: `
    <main class="max-w-3xl mx-auto px-2 md:px-6 pt-10 md:pt-20 font-mono text-sm">
      <fieldset class="tui active bg-[#0a0d12]/95 md:bg-[#0a0d12]/80 px-4 pb-5">
        <legend class="text-silver-100 text-xs font-bold">[ 404 ]</legend>
        <p class="text-silver-600 mt-2"><span class="text-silver-300">luna&#64;ladyluh</span>:~$ cd {{ path }}</p>
        <p class="text-silver-300">bash: cd: {{ path }}: No such file or directory</p>
        <pre class="text-silver-100 leading-none mt-6 mb-6 text-[11px] sm:text-sm select-none" aria-label="404">{{ art() }}</pre>
        <p class="text-silver-500"># this page doesn't exist. maybe it never did.</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <button (click)="go('/')" class="px-3 py-1 border border-silver-300 text-silver-100 hover:bg-silver-300 hover:text-black">[h] cd ~</button>
          <button (click)="go('/store')" class="px-3 py-1 border border-silver-700 text-silver-300 hover:bg-silver-300 hover:text-black">cd ~/store</button>
          <button (click)="go('/vpm')" class="px-3 py-1 border border-silver-700 text-silver-300 hover:bg-silver-300 hover:text-black">cd ~/vpm</button>
        </div>
      </fieldset>
    </main>
  `,
})
export class NotFoundComponent implements OnInit, OnDestroy {
  path = decodeURIComponent(location.pathname);
  private readonly target = [
    ' __ __   ____   __ __ ',
    '|  |  | /    \\ |  |  |',
    '|  |  ||  ()  ||  |  |',
    '|__   ||      ||__   |',
    '   |  ||  ()  |   |  |',
    '   |__| \\____/    |__|',
  ].join('\n');
  art = signal(this.target);
  private timer = 0;
  private onKey = (e: KeyboardEvent) => { if (e.key === 'h' && !(e.target instanceof HTMLInputElement)) this.go('/'); };

  ngOnInit() {
    addEventListener('keydown', this.onKey);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const glyphs = '01<>/{}*#$%&=+;:~';
    let t = 0;
    this.timer = window.setInterval(() => {
      t++;
      const settle = Math.min(1, t / 25);
      this.art.set([...this.target].map((c, i) => {
        if (c === '\n' || c === ' ') return c;
        const n = Math.sin(i * 12.9898 + t * .37) * 43758.5453;
        const r = n - Math.floor(n);
        return r > settle || (settle === 1 && r < .015) ? glyphs[Math.floor(r * 997) % glyphs.length] : c;
      }).join(''));
    }, 60);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
    removeEventListener('keydown', this.onKey);
  }

  go(path: string) { navigate(path); }
}
