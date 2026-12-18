import { Component, ChangeDetectionStrategy, Input, OnDestroy, OnInit, signal } from '@angular/core';

// neofetch-style card: a howling wolf (for Lappland) next to live system info.
const WOLF = String.raw`
                     .
                    / V\
                  / '  /
                 <<   |
                 /    |
               /      |
             /        |
           /    \  \ /
          (      ) | |
  ________|   _/_  | |
<__________\______)\__)`.slice(1).split('\n');

@Component({
  selector: 'app-fetch',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="text-xs md:text-sm">
      <p class="text-silver-600"><span class="text-silver-300">luna&#64;ladyluh</span>:~$ neofetch</p>
      <div class="flex flex-wrap gap-x-8 gap-y-4 mt-3 items-start">
        <pre class="leading-tight select-none text-[10px] md:text-xs">@for (line of wolf; track $index) {<span [style.color]="shade($index)">{{ line }}</span>
}</pre>

        <div class="min-w-[17rem] whitespace-nowrap">
          <p><span class="text-silver-100 font-bold">luna</span><span class="text-silver-500">&#64;</span><span class="text-silver-100 font-bold">ladyluh</span></p>
          <p class="text-silver-700">{{ '-'.repeat(12) }}</p>
          @for (row of rows(); track row[0]; let i = $index) {
          <p class="fetch-line" [style.animation-delay]="(i * 60) + 'ms'">
            <span class="text-silver-200 font-bold">{{ row[0] }}</span><span class="text-silver-600">: </span><span class="text-silver-400">{{ row[1] }}</span>
          </p>
          }
          <div class="flex mt-3">
            @for (c of palette; track c) { <span class="w-5 h-3" [style.background]="c"></span> }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .fetch-line { opacity: 0; animation: fetch-in 0.25s steps(2) forwards; }
    @keyframes fetch-in { to { opacity: 1; } }
  `]
})
export class FetchComponent implements OnInit, OnDestroy {
  @Input() developerName = 'Luna Gelmini';
  @Input() currentTime = '';

  wolf = WOLF;
  palette = ['#0a0d12', '#1d2430', '#323d4e', '#4d5c72', '#687a93', '#8597b0', '#a2b3ca', '#cdd8e6', '#f2f6fb'];
  rows = signal<[string, string][]>([]);
  private start = Date.now();
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.update();
    this.timer = setInterval(() => this.update(), 1000);
  }

  ngOnDestroy(): void { clearInterval(this.timer); }

  // Top of the wolf lighter, bottom darker: same silver scale as the site.
  shade(i: number): string {
    const steps = ['#f2f6fb', '#e3eaf3', '#cdd8e6', '#b8c6d9', '#a2b3ca', '#8597b0', '#687a93'];
    return steps[Math.min(steps.length - 1, Math.floor(i * steps.length / WOLF.length))];
  }

  private update(): void {
    const s = Math.floor((Date.now() - this.start) / 1000);
    const uptime = s < 60 ? s + ' secs' : Math.floor(s / 60) + ' mins, ' + (s % 60) + ' secs';
    this.rows.set([
      ['Name', this.developerName],
      ['Role', 'software engineer'],
      ['OS', 'NixOS x86_64'],
      ['Host', 'ladyluh.dev'],
      ['Uptime', uptime],
      ['Shell', 'fish'],
      ['Editor', 'neovim'],
      ['Theme', 'lappland-silver [dark]'],
      ['Langs', 'C++, C#, Rust, Python, TS'],
      ['Into', 'reverse engineering, vrchat, firmware'],
      ['Local time', this.currentTime || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })],
    ]);
  }
}
