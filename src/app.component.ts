import { ChangeDetectionStrategy, Component, signal, OnInit, AfterViewInit, inject, ElementRef, OnDestroy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

import { FetchComponent } from './components/apps/fetch.component';
import { AboutComponent } from './components/apps/about.component';
import { SkillsComponent } from './components/apps/skills.component';
import { ProjectsComponent } from './components/apps/projects.component';
import { ContactComponent } from './components/apps/contact.component';
import { ExplorerComponent } from './components/apps/explorer.component';
import { NotepadComponent } from './components/apps/notepad.component';
import { WindowTileComponent } from './components/ui/window-tile.component';
import { TopBarComponent } from './components/ui/top-bar.component';
import { MascotComponent } from './components/ui/mascot.component';
import { Poem, POEMS, TRANSLATIONS } from './data/portfolio.data';
import { startAsciiBackground } from './ascii-background';
import { StoreComponent } from './store.component';
import { VpmComponent } from './vpm.component';
import { navigate, View, viewFromPath } from './nav';
import { NotFoundComponent } from './not-found.component';


export interface WindowState {
  id: string;
  title: string;
  isOpen: boolean;
  order: number;
  x: number;
  y: number;
  w: number;
  h: number;
  zIndex: number;
  workspace?: 'dev' | 'poetry';
  poemId?: string;
  minimized?: boolean;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  styles: [`
    @media(min-width:1100px) and (min-height:720px) {
      .luna-host {position:relative;padding:125px 0 0 82px;--legend-offset:104px}
      .luna-host app-mascot.guest {top:133px;left:82px;width:280px;height:260px;z-index:21}
    }
    @media(max-height:719px) { .luna-host app-mascot.guest {display:none} }
  `],
  imports: [
    NotFoundComponent,
    StoreComponent,
    VpmComponent,
    CommonModule,
    FetchComponent,
    AboutComponent,
    SkillsComponent,
    ProjectsComponent,
    ContactComponent,
    ExplorerComponent,
    NotepadComponent,
    WindowTileComponent,
    TopBarComponent,
    MascotComponent
  ],
  host: {
    '(window:mouseup)': 'onDragEnd()',
    '(window:mousemove)': 'onDragMove($event)',
    '(window:resize)': 'onResize()',
    '(document:mousemove)': 'onMouseMove($event)',
    '(window:hashchange)': 'openFromHash()',
    '(window:popstate)': 'syncView()',
    '(document:click)': 'onLinkClick($event)',
    '(document:keydown.escape)': 'closeActive()'
  }
})
export class AppComponent implements OnInit, AfterViewInit, OnDestroy {
  developerName = signal('Luna Gelmini');
  email = signal('contact@ladyluh.dev');
  currentYear = new Date().getFullYear();
  isPoetryEnabled = signal(false);
  t = signal(TRANSLATIONS);
  poems = signal(POEMS);

  currentTime = signal('');
  private intervalId?: any;

  private elementRef = inject(ElementRef);

  mousePosition = signal({ x: 0, y: 0 });
  isMobile = signal(typeof window !== 'undefined' ? window.innerWidth < 768 : false);
  viewportWidth = signal(typeof window !== 'undefined' ? window.innerWidth : 1280);

  windows = signal<{ [key: string]: WindowState }>({
    'about': { id: 'about', title: '~/whoami', isOpen: true, order: 0, x: 50, y: 50, w: 500, h: 350, zIndex: 1, workspace: 'dev' },
    'projects': { id: 'projects', title: '~/projects', isOpen: true, order: 1, x: 580, y: 50, w: 500, h: 400, zIndex: 2, workspace: 'dev' },
    'fetch': { id: 'fetch', title: 'fetch', isOpen: true, order: 2, x: 100, y: 420, w: 550, h: 280, zIndex: 3, workspace: 'dev' },
    'skills': { id: 'skills', title: './list-skills.sh', isOpen: true, order: 3, x: 680, y: 470, w: 400, h: 250, zIndex: 4, workspace: 'dev' },
    'contact': { id: 'contact', title: '/etc/contact', isOpen: true, order: 4, x: 300, y: 200, w: 380, h: 320, zIndex: 5, workspace: 'dev' },
    'explorer': { id: 'explorer', title: "Luna's poems", isOpen: true, order: 0, x: 50, y: 50, w: 600, h: 450, zIndex: 1, workspace: 'poetry' },
  });

  currentWorkspace = signal<'dev' | 'poetry'>('dev');
  activeWindowId = signal<string | null>('fetch');
  maxZIndex = signal(10);
  
  draggingWindowId = signal<string | null>(null);
  dragOverWindowId = signal<string | null>(null);
  dragX = signal(0);
  dragY = signal(0);

  openWindows = computed(() => {
    return Object.values(this.windows())
      .filter((w: WindowState) => w.isOpen && !w.minimized && (!w.workspace || w.workspace === this.currentWorkspace()))
      .sort((a: WindowState, b: WindowState) => a.order - b.order);
  });

  showLuna = computed(() => !this.isMobile() && this.currentWorkspace() === 'dev' && this.openWindows().length === 5);

  gridLayout = computed(() => {
    const count = this.openWindows().length;
    const layouts: { [key: number]: { cols: number; rows: number } } = {
      0: { cols: 1, rows: 1 },
      1: { cols: 1, rows: 1 },
      2: { cols: 2, rows: 1 },
      3: { cols: 3, rows: 1 },
      4: { cols: 2, rows: 2 },
      5: { cols: 3, rows: 2 },
      6: { cols: 3, rows: 2 },
      7: { cols: 4, rows: 2 },
      8: { cols: 4, rows: 2 },
      9: { cols: 3, rows: 3 },
    };

    const fit = Math.max(1, Math.floor(this.viewportWidth() / 400));
    if (layouts[count] && layouts[count].cols > fit) {
      return { cols: fit, rows: Math.ceil(count / fit) };
    }
    if (layouts[count]) {
      return layouts[count];
    }

    const cols = Math.ceil(Math.sqrt(count));
    const rows = Math.ceil(count / cols);
    return { cols, rows };
  });

  gridCols = computed(() => this.gridLayout().cols);
  gridRows = computed(() => this.gridLayout().rows);

  lastRowStartIndex = computed(() => {
    const count = this.openWindows().length;
    const cols = this.gridCols();
    const fullRows = Math.floor(count / cols);
    return fullRows * cols;
  });

  windowsInLastRow = computed(() => {
    const count = this.openWindows().length;
    return count - this.lastRowStartIndex();
  });

  getGridColumn(idx: number): string {
    if (this.isMobile() || this.showLuna()) return 'auto';
    const count = this.openWindows().length;
    const cols = this.gridCols();
    const lastRowStart = this.lastRowStartIndex();
    const inLastRow = this.windowsInLastRow();

    if (idx < lastRowStart || inLastRow >= cols || cols <= 1) {
      return 'auto';
    }

    const positionInLastRow = idx - lastRowStart;
    const totalSpan = cols;
    const baseSpan = Math.floor(totalSpan / inLastRow);
    const remainder = totalSpan % inLastRow;

    const span = baseSpan + (positionInLastRow < remainder ? 1 : 0);
    return 'span ' + span;
  }

  view = signal<View>(viewFromPath(location.pathname));

  syncView(): void {
    this.view.set(viewFromPath(location.pathname));
    const titles: Record<View, string> = { desktop: 'ladyluh ~ $', store: 'ladyluh ~/store $', vpm: 'ladyluh ~/vpm $', notfound: 'ladyluh ~ $ 404' };
    document.title = titles[this.view()];
    const anchor = location.hash.slice(1);
    setTimeout(() => {
      const el = anchor ? document.getElementById(anchor) : null;
      if (el) el.scrollIntoView();
      else document.querySelector('main')?.scrollTo(0, 0);
    });
  }

  onLinkClick(e: MouseEvent): void {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest?.('a') as HTMLAnchorElement | null;
    if (!a || a.target === '_blank' || a.origin !== location.origin) return;
    if (!['/', '/store', '/vpm'].includes(a.pathname.replace(/(.)\/+$/, '$1'))) return;
    e.preventDefault();
    navigate(a.pathname + a.hash);
  }

  ngOnInit(): void {
    this.syncView();
    this.updateTime();
    this.intervalId = setInterval(() => this.updateTime(), 1000);

    this.openFromHash();

    (window as any).unlockPoetry = () => {
      this.isPoetryEnabled.set(true);
      console.log("Poetry workspace unlocked!");
    };
  }

  ngAfterViewInit(): void { this.initWebGL(); }

  ngOnDestroy(): void {
    if (this.intervalId) clearInterval(this.intervalId);
    this.stopAscii?.();
  }

  openFromHash(): void {
    if (typeof window === 'undefined' || window.location.hash !== '#commissions') return;
    history.replaceState(null, '', '/store#commissions');
    this.syncView();
  }

  updateTime(): void {
    this.currentTime.set(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
  }

  getPoemById(id?: string): Poem | undefined {
    if (!id) return undefined;
    return this.poems().find(p => p.id === id);
  }

  toggleWindow(id: string): void {
    if (this.view() !== 'desktop') {
      navigate('/');
      if (this.windows()[id].isOpen && !this.windows()[id].minimized) { this.activeWindowId.set(id); return; }
    }
    this.windows.update(windows => {
      const w = windows[id];
      if (w.minimized) { w.minimized = false; w.isOpen = true; }
      else w.isOpen = !w.isOpen;
      return { ...windows };
    });
    this.activeWindowId.set(id);
  }

  setWorkspace(ws: 'dev' | 'poetry') {
    this.currentWorkspace.set(ws);
    const firstOpen = this.openWindows()[0];
    if (firstOpen) this.activeWindowId.set(firstOpen.id);
  }

  openPoem(poemId: string) {
    const poem = this.poems().find(p => p.id === poemId);
    if (!poem) return;

    const windowId = `poem-${poemId}`;

    this.windows.update(windows => {
      if (!windows[windowId]) {
        windows[windowId] = {
          id: windowId,
          title: `${poem.title}.txt`,
          isOpen: true,
          order: Object.keys(windows).length,
          x: 100 + (Math.random() * 200),
          y: 100 + (Math.random() * 200),
          w: 400,
          h: 500,
          zIndex: this.maxZIndex() + 1,
          workspace: 'poetry',
          poemId: poemId
        };
      } else {
        windows[windowId].isOpen = true;
      }
      return { ...windows };
    });

    this.focusWindow(windowId);
  }

  minimizeWindow(event: MouseEvent, id: string): void {
    event.stopPropagation();
    const tile = document.getElementById(id);
    const target = document.querySelector<HTMLElement>(`header [data-window="${CSS.escape(id)}"]`);
    if (tile && target && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const from = tile.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const outline = document.createElement('div');
      outline.style.cssText = `position:fixed;pointer-events:none;z-index:10001;border:1px solid #b8c6d9;
        background:#1d243060;left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px`;
      document.body.append(outline);
      const flight = outline.animate([
        {opacity:.8},
        {left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px',opacity:.25}
      ], {duration:320,easing:'cubic-bezier(.25,.7,.25,1)'});
      flight.onfinish = flight.oncancel = () => outline.remove();
    }
    this.windows.update(windows => {
      windows[id].minimized = true;
      return { ...windows };
    });
    if (this.activeWindowId() === id) this.activeWindowId.set(this.openWindows()[0]?.id ?? null);
  }

  closeWindow(event: MouseEvent | undefined, id: string): void {
    if (event) event.stopPropagation();
    this.windows.update(windows => {
      windows[id].isOpen = false;
      windows[id].minimized = false;
      return { ...windows };
    });
    if (this.activeWindowId() === id) {
      const nextWindow = this.openWindows()[0];
      this.activeWindowId.set(nextWindow ? nextWindow.id : null);
    }
  }

  closeActive(): void {
    if (this.view() !== 'desktop') return;
    const id = this.activeWindowId();
    if (id && this.windows()[id]?.isOpen) this.closeWindow(undefined, id);
  }

  focusWindow(id: string): void {
    this.activeWindowId.set(id);
    const newZ = this.maxZIndex() + 1;
    this.maxZIndex.set(newZ);
    this.windows.update(windows => {
      windows[id].zIndex = newZ;
      return { ...windows };
    });
  }

  onDragStart(event: MouseEvent, id: string): void {
    event.preventDefault();
    window.dispatchEvent(new Event('luna-drag'));
    this.draggingWindowId.set(id);
    this.dragX.set(event.clientX);
    this.dragY.set(event.clientY);
    this.focusWindow(id);
  }

  onDragMove(event: MouseEvent): void {
    if (!this.draggingWindowId()) return;

    this.dragX.set(event.clientX);
    this.dragY.set(event.clientY);

    const dragOverElement = document.elementFromPoint(event.clientX, event.clientY)?.closest('.window-tile');
    if (dragOverElement && dragOverElement.id !== this.draggingWindowId()) {
      this.dragOverWindowId.set(dragOverElement.id);
    } else {
      this.dragOverWindowId.set(null);
    }
  }

  onDragEnd(): void {
    const sourceId = this.draggingWindowId();
    const targetId = this.dragOverWindowId();

    if (sourceId && targetId) {
      this.windows.update(windows => {
        const sourceOrder = windows[sourceId].order;
        windows[sourceId].order = windows[targetId].order;
        windows[targetId].order = sourceOrder;
        return { ...windows };
      });
    }

    this.draggingWindowId.set(null);
    this.dragOverWindowId.set(null);
  }

  private stopAscii?: () => void;

  initWebGL(): void {
    const canvas = this.elementRef.nativeElement.ownerDocument.querySelector('#bg-canvas') as HTMLCanvasElement | null;
    if (canvas) this.stopAscii = startAsciiBackground(canvas, () => this.mousePosition());
  }

  onResize(): void {
    if (typeof window !== 'undefined') {
      this.isMobile.set(window.innerWidth < 768);
      this.viewportWidth.set(window.innerWidth);
    }

  }

  onMouseMove(event: MouseEvent) {
    const x = (event.clientX / window.innerWidth) * 2 - 1;
    const y = -(event.clientY / window.innerHeight) * 2 + 1;
    this.mousePosition.set({ x, y });
  }
}
