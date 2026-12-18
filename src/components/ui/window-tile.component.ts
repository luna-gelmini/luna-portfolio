import { Component, ChangeDetectionStrategy, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-window-tile',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset [id]="window.id"
      class="window-tile tui relative w-full h-full bg-[#0a0d12]/95 md:bg-[#0a0d12]/60 flex flex-col overflow-hidden px-1 pb-1"
      [class.active]="isActive"
      [class.z-20]="isActive" [class.z-10]="!isActive"
      [class.opacity-50]="isDragging"
      (mousedown)="focus.emit()">

      <legend style="margin-inline-start:var(--legend-offset, 0px)" (mousedown)="dragStart.emit($event)" class="cursor-move select-none text-[10px] md:text-xs font-bold"
        [class.bg-silver-300]="isActive" [class.text-black]="isActive" [class.text-silver-600]="!isActive">
        [ {{ window.title }} ]
      </legend>

      <div class="absolute top-0 right-2 flex gap-1 text-[10px] md:text-xs text-silver-600 bg-[#0a0d12] px-1 -translate-y-px select-none">
        <button (click)="minimize.emit($event)" title="minimize" class="hover:text-silver-200">[-]</button>
        <button (click)="close.emit($event)" title="close" class="hover:text-silver-200">[x]</button>
      </div>

      <ng-content></ng-content>

      @if (isDragOver && !isDragging) {
      <div class="absolute inset-0 bg-black/70 z-50 flex items-center justify-center border border-silver-300">
        <span class="text-silver-200 text-sm">[ drop to swap ]</span>
      </div>
      }
    </fieldset>
  `
})
export class WindowTileComponent {
  @Input() window!: any;
  @Input() isActive = false;
  @Input() isDragging = false;
  @Input() isDragOver = false;

  @Output() focus = new EventEmitter<void>();
  @Output() dragStart = new EventEmitter<MouseEvent>();
  @Output() minimize = new EventEmitter<MouseEvent>();
  @Output() close = new EventEmitter<MouseEvent>();
}
