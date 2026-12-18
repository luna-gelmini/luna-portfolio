import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommissionsComponent } from './components/apps/commissions.component';
import { STORE } from './data/portfolio.data';

// Standalone /store page: shop items (Stripe Payment Links) + commission prices.
@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommissionsComponent],
  template: `
    <div class="min-h-[100dvh] w-full bg-black text-gray-300 font-mono antialiased selection:bg-pink-400/20">
      <header class="sticky top-0 z-10 bg-black/80 backdrop-blur-md border-b border-pink-500/20 h-10 md:h-12 shadow-[0_0_15px_rgba(236,72,153,0.1)]">
        <div class="max-w-4xl mx-auto h-full px-4 flex items-center justify-between text-xs md:text-sm">
          <div class="text-pink-400/90 flex items-center gap-2">
            <span class="text-purple-500">➜</span> ~/store
          </div>
          <a href="/" class="text-gray-500 hover:text-pink-400 transition-colors">cd ~/portfolio</a>
        </div>
      </header>

      <main class="max-w-4xl mx-auto px-4 py-8 space-y-10">
        <section>
          <p class="text-gray-500 text-xs md:text-sm"><span class="text-purple-500">➜</span> ls ./shop</p>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
            @for (item of store; track item.name) {
            <div class="flex flex-col bg-[#0a0a10] border border-gray-800 hover:border-pink-500/30 rounded-lg p-4 transition-colors">
              <div class="flex items-start justify-between gap-2">
                <h3 class="text-gray-100 font-bold text-sm">{{ item.name }}</h3>
                <span class="text-pink-400 font-bold text-sm whitespace-nowrap">{{ item.price }}</span>
              </div>
              <p class="text-gray-500 text-xs mt-2 flex-grow leading-relaxed">{{ item.description }}</p>
              @if (item.link) {
              <a [href]="item.link" target="_blank" rel="noopener"
                class="mt-4 text-center text-xs px-3 py-2 bg-gray-800 hover:bg-pink-600 text-white rounded transition-colors">./buy</a>
              } @else {
              <span class="mt-4 text-center text-xs px-3 py-2 border border-dashed border-gray-700 text-gray-500 rounded">coming soon</span>
              }
            </div>
            }
          </div>
        </section>

        <section id="commissions" class="border border-gray-800 rounded-lg bg-[#0a0a10] p-4 md:p-6">
          <app-commissions email="contact@ladyluh.dev"></app-commissions>
        </section>

        <p class="text-center text-[11px] text-gray-600 pb-4">payments are handled by stripe · prices in USD</p>
      </main>
    </div>
  `
})
export class StoreComponent {
  store = STORE;
}
