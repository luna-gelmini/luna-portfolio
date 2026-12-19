import { Component, ChangeDetectionStrategy, Input, OnDestroy, OnInit, signal } from '@angular/core';
import { COMMISSIONS } from '../../data/portfolio.data';

@Component({
  selector: 'app-commissions',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="text-xs md:text-sm space-y-4 w-full max-w-xl">
      <div class="flex flex-wrap items-baseline gap-x-3">
        <h2 class="text-base md:text-lg font-bold text-silver-100">avatar commissions</h2>
        <span class="text-[10px] px-1 bg-silver-300 text-black font-bold">open</span>
        <span class="text-silver-600">vrchat · pc &amp; quest</span>
      </div>

      <div class="space-y-1">
        @for (item of data.prices; track item.name) {
        <div class="flex items-baseline gap-2">
          <span class="text-silver-300 whitespace-nowrap">{{ item.name }}</span>
          <span class="flex-1 border-b border-dotted border-silver-800 translate-y-[-3px]"></span>
          <span class="text-silver-100 font-bold whitespace-nowrap">{{ item.price }}</span>
        </div>
        }
      </div>

      <div class="text-silver-500 leading-relaxed space-y-1">
        <p># {{ data.ripNote }}</p>
        <p># {{ data.payment }}</p>
      </div>

      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
        <button (click)="copyDiscord()"
          class="px-3 py-1.5 border border-silver-300 text-silver-100 hover:bg-silver-300 hover:text-black">
          [d] {{ copied() ? 'copied! paste it in discord' : 'dm ' + data.discord + ' on discord' }}
        </button>
        <a href="mailto:{{email}}?subject=Avatar%20commission" class="text-silver-600 hover:text-silver-300">or mail {{ email }}</a>
        <a [href]="data.kofi" target="_blank" rel="noopener" class="text-silver-600 hover:text-silver-300">ko-fi.com/luna_wolf</a>
      </div>
    </div>
  `
})
export class CommissionsComponent implements OnInit, OnDestroy {
  @Input() email = 'contact@ladyluh.dev';
  data = COMMISSIONS;
  copied = signal(false);

  ngOnInit(): void { document.addEventListener('keydown', this.onKey); }
  ngOnDestroy(): void { document.removeEventListener('keydown', this.onKey); }

  private onKey = (e: KeyboardEvent) => {
    if (e.key === 'd' && !e.ctrlKey && !e.metaKey && !e.altKey) this.copyDiscord();
  };

  copyDiscord(): void {
    navigator.clipboard?.writeText(this.data.discord.replace(/^@/, '')).then(() => {
      this.copied.set(true);
      window.dispatchEvent(new Event('luna-cheer'));
      setTimeout(() => this.copied.set(false), 2500);
    });
  }
}
