import { MascotComponent } from './components/ui/mascot.component';
import { AfterViewInit, ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal } from '@angular/core';
import { VPM_URL } from './data/portfolio.data';
import { loadVpm, VpmPackage } from './vpm-feed';

@Component({
  selector: 'app-vpm-page',
  standalone: true, imports: [MascotComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    :host {display:block}
    @media(min-width:1100px) and (min-height:650px) {
      main {padding-top:clamp(124px,10vw,155px);max-width:min(56rem,76vw)}
      fieldset.active {position:relative;background:#0a0d12;overflow:visible;padding-left:36px;padding-top:8px;min-height:clamp(138px,11.7vw,175px)}
      fieldset.active > legend {margin-left:clamp(158px,14vw,214px)}
    }
  `],
  template: `
      <main class="max-w-4xl mx-auto px-4 py-8 space-y-8 pb-4 text-xs md:text-sm">
        <fieldset class="tui active bg-[#0a0d12]/95 md:bg-[#0a0d12]/70 px-4 pb-4">
          <legend class="bg-silver-300 text-black text-xs font-bold">[ ~/readme.md ]</legend>
          <app-mascot class="dock" mode="vpm"></app-mascot>
          <p class="text-silver-600 mt-2"><span class="text-silver-300">luna&#64;ladyluh</span>:~$ cat readme.md</p>
          <p class="text-silver-200 mt-2 leading-relaxed">free unity tools for vrchat avatars. add the listing to the vrchat creator companion once, and it installs and updates them for you.</p>
          <div class="mt-3 flex flex-wrap items-center gap-2">
            <code class="px-2 py-1 border border-silver-800 text-silver-300 break-all">{{ url }}</code>
            <a [href]="vccLink" class="px-3 py-1 border border-silver-300 text-silver-100 hover:bg-silver-300 hover:text-black">[a] add to vcc</a>
            <button (click)="copy()" class="px-3 py-1 border border-silver-700 text-silver-300 hover:bg-silver-300 hover:text-black">[c] {{ copied() ? 'copied!' : 'copy url' }}</button>
          </div>
        </fieldset>

        <fieldset class="tui bg-[#0a0d12]/95 md:bg-[#0a0d12]/70 px-4 pb-4">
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
  `
})
export class VpmComponent implements OnInit, AfterViewInit, OnDestroy {
  url = VPM_URL;
  vccLink = 'vcc://vpm/addRepo?url=' + encodeURIComponent(VPM_URL);
  packages = signal<VpmPackage[]>([]);
  error = signal<string | null>(null);
  copied = signal(false);

  async ngOnInit() {
    try { this.packages.set(await loadVpm()); } catch (e: any) { this.error.set(e.message ?? 'failed to load'); }
  }

  ngAfterViewInit(): void {
    document.addEventListener('keydown', this.onKey);
  }

  ngOnDestroy(): void { document.removeEventListener('keydown', this.onKey); }

  private onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'a') window.location.href = this.vccLink;
    if (e.key === 'c') this.copy();
  };

  copy(): void {
    navigator.clipboard?.writeText(this.url).then(() => { this.copied.set(true); setTimeout(() => this.copied.set(false), 1500); });
  }

}
