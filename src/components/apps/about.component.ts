import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TRANSLATIONS } from '../../data/portfolio.data';

@Component({
  selector: 'app-about',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="text-xs md:text-sm leading-relaxed">
      <p class="text-silver-600"><span class="text-silver-300">luna&#64;ladyluh</span>:~$ whoami</p>
      <p class="mt-2 font-bold text-silver-100">Luna Gelmini · freelance software engineer</p>
      <p class="text-silver-200 mt-2">{{ t.aboutIntro }}</p>
      <p class="text-silver-500 mt-4">&gt; {{ t.aboutQuote }}</p>
    </div>
  `
})
export class AboutComponent {
  t = TRANSLATIONS;
}
