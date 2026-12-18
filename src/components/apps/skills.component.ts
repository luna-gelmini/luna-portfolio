import { Component, ChangeDetectionStrategy } from '@angular/core';
import { SKILLS } from '../../data/portfolio.data';

@Component({
  selector: 'app-skills',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="text-xs md:text-sm">
      <p class="text-silver-600"><span class="text-silver-300">luna&#64;ladyluh</span>:~$ ./list-skills.sh</p>
      <div class="grid gap-x-4 mt-2" style="grid-template-columns:repeat(auto-fill,minmax(9.5rem,1fr))">
        @for (skill of skills; track skill.name; let i = $index) {
        <div class="flex items-center gap-2 py-0.5 hover:bg-silver-300 hover:text-black group">
          <span class="text-silver-700 group-hover:text-black">{{ (i + 1).toString().padStart(2, '0') }}</span>
          <img [src]="skill.icon" [alt]="" class="w-3.5 h-3.5 grayscale opacity-60 group-hover:opacity-100">
          <span class="text-silver-200 group-hover:text-black lowercase">{{ skill.name }}</span>
        </div>
        }
      </div>
      <p class="text-silver-600 mt-2">[ok] {{ skills.length }} skills loaded</p>
    </div>
  `
})
export class SkillsComponent {
  skills = SKILLS;
}
