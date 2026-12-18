import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { COMMISSIONS } from '../../data/portfolio.data';

@Component({
  selector: 'app-commissions',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="font-mono text-xs md:text-sm space-y-5 w-full max-w-xl">
      <div>
        <p class="text-gray-500"><span class="text-purple-500">➜</span> cat commissions.md</p>
        <h2 class="text-lg md:text-xl font-bold text-gray-100 mt-2 flex items-center gap-2">
          avatar commissions
          <span class="text-[10px] bg-pink-500/10 text-pink-400 border border-pink-500/20 px-1.5 py-0.5 rounded">open</span>
        </h2>
        <p class="text-purple-400 text-xs mt-1">vrchat · pc &amp; quest · prices in USD</p>
      </div>

      <div class="space-y-1.5">
        @for (item of data.prices; track item.name) {
        <div class="flex items-baseline gap-2">
          <span class="text-gray-300 whitespace-nowrap">{{ item.name }}</span>
          <span class="flex-1 border-b border-dotted border-gray-700 translate-y-[-3px]"></span>
          <span class="text-pink-400 font-bold whitespace-nowrap">{{ item.price }}</span>
        </div>
        }
      </div>

      <div class="border-l-2 border-pink-500/40 bg-pink-500/5 px-3 py-2">
        <p class="text-pink-500 font-bold mb-1"># about rips</p>
        <p class="text-gray-400 leading-relaxed">{{ data.ripNote }}</p>
      </div>

      <div>
        <p class="text-pink-500 font-bold mb-1"># payment</p>
        <p class="text-gray-400 leading-relaxed">{{ data.payment }}</p>
      </div>

      <a href="mailto:{{email}}?subject=Avatar%20commission"
        class="inline-block px-3 py-1.5 border border-silver-300 text-silver-100 hover:bg-silver-300 hover:text-black">
        ./request --email {{ email }}
      </a>
      @if (data.discord) {
      <p class="text-gray-500">or dm me on discord: <span class="text-pink-400">{{ data.discord }}</span></p>
      }
    </div>
  `
})
export class CommissionsComponent {
  @Input() email = 'contact@ladyluh.dev';
  data = COMMISSIONS;
}
