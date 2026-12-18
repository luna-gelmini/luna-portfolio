import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { TRANSLATIONS, SOCIALS } from '../../data/portfolio.data';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { LowerCasePipe } from '@angular/common';

@Component({
  selector: 'app-contact',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LowerCasePipe],
  template: `
    <div class="text-xs md:text-sm leading-relaxed">
      <p class="text-silver-600"><span class="text-silver-300">luna&#64;ladyluh</span>:~$ cat /etc/contact</p>
      <p class="text-silver-100 font-bold mt-2">{{ t.contactTitle | lowercase }}</p>
      <p class="text-silver-500">{{ t.contactText }}</p>
      <div class="mt-3 space-y-1">
        <a href="mailto:{{email}}" class="flex gap-3 hover:bg-silver-300 hover:text-black group">
          <span class="text-silver-600 group-hover:text-black w-16">mail</span><span class="text-silver-200 group-hover:text-black">{{ email }}</span>
        </a>
        @for (social of socials; track social.name) {
        <a [href]="social.url" target="_blank" rel="noopener" class="flex gap-3 hover:bg-silver-300 hover:text-black group">
          <span class="text-silver-600 group-hover:text-black w-16">{{ social.name | lowercase }}</span><span class="text-silver-200 group-hover:text-black truncate">{{ social.url.replace('https://', '') }}</span>
        </a>
        }
      </div>
    </div>
  `
})
export class ContactComponent {
  @Input() email = 'contact@ladyluh.dev';
  t = TRANSLATIONS;
  socials = SOCIALS;

  constructor(private sanitizer: DomSanitizer) {}

  getSafeIcon(icon: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(icon);
  }
}
