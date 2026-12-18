import { Component, ChangeDetectionStrategy, signal, OnInit } from '@angular/core';
import { LowerCasePipe } from '@angular/common';

@Component({
  selector: 'app-projects',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LowerCasePipe],
  template: `
    <div class="text-xs md:text-sm">
      <p class="text-silver-600"><span class="text-silver-300">luna&#64;ladyluh</span>:~$ ls -l ~/projects</p>
      @if (loading()) {
        <p class="text-silver-500 mt-2">fetching from github<span class="blinking-cursor">_</span></p>
      } @else if (error()) {
        <p class="text-red-400 mt-2">ls: cannot access github: {{ error() }}</p>
      } @else {
        <p class="text-silver-600 mt-1">total {{ projects().length }}</p>
        @for (project of projects(); track project.title) {
        <a [href]="project.url" target="_blank" rel="noopener noreferrer"
          class="group block py-1.5 border-b border-dashed border-silver-900 hover:bg-silver-300 hover:text-black">
          <div class="flex gap-3 items-baseline">
            <span class="text-silver-600 group-hover:text-black hidden md:inline">drwxr-xr-x</span>
            <span class="font-bold text-silver-100 group-hover:text-black">{{ project.title }}/</span>
            <span class="text-silver-500 group-hover:text-black">{{ project.type | lowercase }}</span>
            @if (project.stars > 0) { <span class="text-silver-500 group-hover:text-black">★{{ project.stars }}</span> }
          </div>
          <div class="text-silver-500 group-hover:text-black pl-0 md:pl-[6.5rem] truncate"># {{ project.desc || 'no description' }}</div>
        </a>
        }
      }
    </div>
  `
})
export class ProjectsComponent implements OnInit {
  projects = signal<any[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  async ngOnInit() {
    try {
      // Fetch public repos from user 'iLadyLuh'
      const response = await fetch('https://api.github.com/users/luna-gelmini/repos?sort=updated&per_page=12');
      if (!response.ok) {
        throw new Error('request failed (' + response.status + ')');
      }
      
      const repos = await response.json();
      
      const mappedProjects = repos
        .filter((repo: any) => !repo.fork)
        .map((repo: any) => ({
          title: repo.name,
          type: repo.language || 'Repository',
          desc: repo.description,
          url: repo.html_url,
          stars: repo.stargazers_count,
          // Use topics if available, fallback to language
          tech: repo.topics && repo.topics.length > 0 
            ? repo.topics 
            : (repo.language ? [repo.language] : [])
        }));

      this.projects.set(mappedProjects);
      this.loading.set(false);
    } catch (err: any) {
      this.error.set(err.message || 'Ocorreu um erro desconhecido.');
      this.loading.set(false);
    }
  }
}
