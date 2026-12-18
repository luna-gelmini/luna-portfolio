import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { startAsciiBackground } from './ascii-background';
import { VPM_URL } from './data/portfolio.data';
import { loadVpm, VpmPackage } from './vpm-feed';

// /vpm: the VRChat Creator Companion listing, read live from vpm.ladyluh.dev/index.json.
@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:mousemove)': 'onMouseMove($event)' },
  template: `
    <div class="h-[100dvh] w-full overflow-y-auto text-silver-300 antialiased selection:bg-silver-300 selection:text-black">
      <header class="sticky top-0 z-10 bg-[#0a0d12] border-b border-silver-800 h-10 md:h-12">
        <div class="max-w-4xl mx-auto h-full px-4 flex items-center justify-between text-xs md:text-sm">
          <div class="text-silver-300 flex items-center gap-2"><span class="text-silver-500">➜</span> ~/vpm</div>
          <div class="flex gap-2">
            <a href="/store" class="px-2 py-0.5 border border-silver-700 text-silver-300 hover:bg-silver-300 hover:text-black">store</a>
            <a href="/" class="px-2 py-0.5 border border-silver-700 text-silver-300 hover:bg-silver-300 hover:text-black">cd ~/portfolio</a>
          </div>
        </div>
      </header>

      <main class="max-w-4xl mx-auto px-4 py-8 space-y-8 pb-14 text-xs md:text-sm">
        <fieldset class="tui active bg-[#0a0d12]/70 px-4 pb-4">
          <legend class="bg-silver-300 text-black text-xs font-bold">[ ~/readme.md ]</legend>
          <p class="text-silver-600 mt-2"><span class="text-silver-300">luna&#64;ladyluh</span>:~$ cat readme.md</p>
          <p class="text-silver-200 mt-2 leading-relaxed">free unity tools for vrchat avatars. add the listing to the vrchat creator companion once, and it installs and updates them for you.</p>
          <div class="mt-3 flex flex-wrap items-center gap-2">
            <code class="px-2 py-1 border border-silver-800 text-silver-300 break-all">{{ url }}</code>
            <a [href]="vccLink" class="px-3 py-1 border border-silver-300 text-silver-100 hover:bg-silver-300 hover:text-black">[a] add to vcc</a>
            <button (click)="copy()" class="px-3 py-1 border border-silver-700 text-silver-300 hover:bg-silver-300 hover:text-black">[c] {{ copied() ? 'copied!' : 'copy url' }}</button>
          </div>
        </fieldset>

        <fieldset class="tui bg-[#0a0d12]/70 px-4 pb-4">
          <legend class="text-silver-300 text-xs font-bold">[ ~/packages ]</legend>
          <p class="text-silver-600 mt-2"><span class="text-silver-300">luna&#64;ladyluh</span>:~$ vpm list</p>
          @if (error()) {
            <p class="text-red-400 mt-2">vpm: {{ error() }}</p>
          } @else if (!packages().length) {
            <p class="text-silver-500 mt-2">loading<span class="blinking-cursor">_</span></p>
          }
          @for (p of packages(); track p.id) {
          <div class="py-3 border-b border-dashed border-silver-900">
            <div class="flex flex-wrap items-baseline gap-x-3">
              <span class="text-silver-100 font-bold">{{ p.name }}</span>
              <span class="text-silver-300">v{{ p.version }}</span>
              <span class="text-silver-600">{{ p.id }}</span>
            </div>
            <p class="text-silver-500 mt-1"># {{ p.description }}</p>
            <div class="flex gap-3 mt-1">
              @if (p.deps.length) { <span class="text-silver-600">needs: {{ p.deps.join(', ') }}</span> }
              @if (p.repo) {
              <a [href]="p.repo" target="_blank" rel="noopener" class="text-silver-300 hover:bg-silver-300 hover:text-black">[github]</a>
              <a [href]="p.repo + '/releases'" target="_blank" rel="noopener" class="text-silver-300 hover:bg-silver-300 hover:text-black">[releases]</a>
              }
            </div>
          </div>
          }
        </fieldset>
      </main>

      <footer class="fixed bottom-0 left-0 right-0 z-10 h-7 bg-[#0a0d12] border-t border-silver-800 px-3 flex items-center gap-4 text-[10px] md:text-xs text-silver-500 select-none">
        <span><span class="text-silver-300">[a]</span> add to vcc</span>
        <span><span class="text-silver-300">[c]</span> copy url</span>
        <span class="ml-auto text-silver-600">free · open source</span>
      </footer>
    </div>
  `
})
export class VpmComponent implements OnInit, AfterViewInit, OnDestroy {
  url = VPM_URL;
  vccLink = 'vcc://vpm/addRepo?url=' + encodeURIComponent(VPM_URL);
  packages = signal<VpmPackage[]>([]);
  error = signal<string | null>(null);
  copied = signal(false);
  private el = inject(ElementRef);
  private mouse = { x: 0, y: 0 };
  private stop?: () => void;

  async ngOnInit() {
    try { this.packages.set(await loadVpm()); } catch (e: any) { this.error.set(e.message ?? 'failed to load'); }
  }

  ngAfterViewInit(): void {
    const canvas = this.el.nativeElement.ownerDocument.querySelector('#bg-canvas') as HTMLCanvasElement | null;
    if (canvas) this.stop = startAsciiBackground(canvas, () => this.mouse);
    document.addEventListener('keydown', this.onKey);
  }

  ngOnDestroy(): void { this.stop?.(); document.removeEventListener('keydown', this.onKey); }

  private onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'a') window.location.href = this.vccLink;
    if (e.key === 'c') this.copy();
  };

  copy(): void {
    navigator.clipboard?.writeText(this.url).then(() => { this.copied.set(true); setTimeout(() => this.copied.set(false), 1500); });
  }

  onMouseMove(e: MouseEvent): void {
    this.mouse = { x: (e.clientX / window.innerWidth) * 2 - 1, y: -(e.clientY / window.innerHeight) * 2 + 1 };
  }
}
