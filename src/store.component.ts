import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { loadVpm, VpmPackage } from './vpm-feed';
import { CommissionsComponent } from './components/apps/commissions.component';
import { STORE } from './data/portfolio.data';
import { startAsciiBackground } from './ascii-background';

// Standalone /store page: shop items (Stripe Payment Links) + commission prices.
@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommissionsComponent],
  host: { '(document:mousemove)': 'onMouseMove($event)' },
  template: `
    <div class="h-[100dvh] w-full overflow-y-auto text-silver-300 antialiased selection:bg-silver-300 selection:text-black">
      <header class="sticky top-0 z-10 bg-[#0a0d12] border-b border-silver-800 h-10 md:h-12">
        <div class="max-w-4xl mx-auto h-full px-4 flex items-center justify-between text-xs md:text-sm">
          <div class="text-silver-300 flex items-center gap-2"><span class="text-silver-500">➜</span> ~/store</div>
          <a href="/" class="px-2 py-0.5 border border-silver-700 text-silver-300 hover:bg-silver-300 hover:text-black">cd ~/portfolio</a>
        </div>
      </header>

      <main class="max-w-4xl mx-auto px-4 py-8 space-y-8 pb-14">
        <fieldset class="tui active bg-[#0a0d12]/70 px-4 pb-4">
          <legend class="bg-silver-300 text-black text-xs font-bold">[ ./shop ]</legend>
          <p class="text-silver-600 text-xs md:text-sm mt-2"><span class="text-silver-300">luna&#64;ladyluh</span>:~$ ls ./shop</p>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
            @for (item of store; track item.name) {
            <fieldset class="tui flex flex-col px-3 pb-3">
              <legend class="text-silver-200 text-xs font-bold">[ {{ item.name }} ]</legend>
              <p class="text-silver-100 font-bold text-sm mt-1">{{ item.price }}</p>
              <p class="text-silver-500 text-xs mt-2 flex-grow leading-relaxed"># {{ item.description }}</p>
              @if (item.link) {
              <a [href]="item.link" target="_blank" rel="noopener"
                class="mt-3 text-center text-xs px-3 py-1.5 border border-silver-300 text-silver-100 hover:bg-silver-300 hover:text-black">[b] buy</a>
              } @else {
              <span class="mt-3 text-center text-xs px-3 py-1.5 border border-dashed border-silver-800 text-silver-600">coming soon<span class="blinking-cursor">_</span></span>
              }
            </fieldset>
            }
          </div>
        </fieldset>

        <fieldset class="tui bg-[#0a0d12]/70 px-4 pb-4">
          <legend class="text-silver-300 text-xs font-bold">[ ./free ]</legend>
          <p class="text-silver-600 text-xs md:text-sm mt-2"><span class="text-silver-300">luna&#64;ladyluh</span>:~$ vpm list   <span class="text-silver-700"># free, install through the vcc</span></p>
          <div class="mt-2 text-xs md:text-sm">
            @for (p of free(); track p.id) {
            <a [href]="p.repo || '/vpm'" target="_blank" rel="noopener" class="group flex flex-wrap gap-x-3 py-1 border-b border-dashed border-silver-900 hover:bg-silver-300 hover:text-black">
              <span class="text-silver-100 font-bold group-hover:text-black">{{ p.name }}</span>
              <span class="text-silver-400 group-hover:text-black">v{{ p.version }}</span>
              <span class="text-silver-500 group-hover:text-black truncate"># {{ p.description }}</span>
            </a>
            } @empty {
            <p class="text-silver-500">loading<span class="blinking-cursor">_</span></p>
            }
          </div>
          <a href="/vpm" class="inline-block mt-3 text-xs px-3 py-1.5 border border-silver-300 text-silver-100 hover:bg-silver-300 hover:text-black">[v] add them to vcc</a>
        </fieldset>

        <fieldset id="commissions" class="tui bg-[#0a0d12]/70 px-4 md:px-6 pb-5">
          <legend class="text-silver-300 text-xs font-bold">[ ~/commissions.md ]</legend>
          <div class="mt-2"><app-commissions email="contact@ladyluh.dev"></app-commissions></div>
        </fieldset>
      </main>

      <footer class="fixed bottom-0 left-0 right-0 z-10 h-7 bg-[#0a0d12] border-t border-silver-800 px-3 flex items-center gap-4 text-[10px] md:text-xs text-silver-500 select-none">
        <span><span class="text-silver-300">[b]</span> buy</span>
        <span><span class="text-silver-300">[v]</span> vpm</span>
        <span>payments by stripe · prices in USD</span>
        <span class="ml-auto text-silver-600">luna&#64;ladyluh.dev</span>
      </footer>
    </div>
  `
})
export class StoreComponent implements OnInit, AfterViewInit, OnDestroy {
  store = STORE;
  free = signal<VpmPackage[]>([]);

  async ngOnInit() {
    try { this.free.set(await loadVpm()); } catch { /* the /vpm link still works */ }
  }
  private el = inject(ElementRef);
  private mouse = { x: 0, y: 0 };
  private stop?: () => void;

  ngAfterViewInit(): void {
    const canvas = this.el.nativeElement.ownerDocument.querySelector('#bg-canvas') as HTMLCanvasElement | null;
    if (canvas) this.stop = startAsciiBackground(canvas, () => this.mouse);
    document.addEventListener('keydown', this.onKey);
  }

  ngOnDestroy(): void { this.stop?.(); document.removeEventListener('keydown', this.onKey); }

  private onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'v') window.location.href = '/vpm';
  };

  onMouseMove(e: MouseEvent): void {
    this.mouse = { x: (e.clientX / window.innerWidth) * 2 - 1, y: -(e.clientY / window.innerHeight) * 2 + 1 };
  }
}
