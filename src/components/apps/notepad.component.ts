import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { Poem } from '../../data/portfolio.data';

@Component({
  selector: 'app-notepad',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (poem) {
    <div class="max-w-2xl text-xs md:text-sm leading-relaxed">
      <p class="text-silver-600"><span class="text-silver-300">luna&#64;ladyluh</span>:~/poems$ less "{{ poem.title }}.txt"</p>
      <h1 class="text-silver-100 font-bold text-base md:text-lg mt-3">{{ poem.title }}</h1>
      <p class="text-silver-700">{{ '─'.repeat(poem.title.length + 4) }}</p>
      <div class="whitespace-pre-line text-silver-200 mt-3">{{ poem.content }}</div>
      <p class="text-silver-600 mt-6">(END)</p>
    </div>
    }
  `
})
export class NotepadComponent {
  @Input() poem?: Poem;
}
