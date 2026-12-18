import { Component, ChangeDetectionStrategy, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-window-tile',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [id]="window.id"
      class="window-tile relative w-full h-full bg-[#0b0c0e] border flex flex-col overflow-hidden"
      [class.border-silver-300]="isActive" [class.border-silver-800]="!isActive"
      [class.z-20]="isActive" [class.z-10]="!isActive"
      [class.opacity-50]="isDragging"
      (mousedown)="focus.emit()">

      <!-- Title bar: inverted when the window is active -->
      <div class="flex items-center px-2 h-7 select-none flex-shrink-0 border-b"
        [class.bg-silver-300]="isActive" [class.text-black]="isActive" [class.border-silver-300]="isActive"
        [class.border-silver-800]="!isActive" [class.text-silver-600]="!isActive">

        <div (mousedown)="dragStart.emit($event)" class="flex-1 flex items-center cursor-move h-full text-[10px] md:text-xs font-bold tracking-wide">
          [ {{ window.title }} ]
        </div>

        <div class="flex items-center gap-1 text-[10px] md:text-xs">
          <button class="px-1 hover:underline">[-]</button>
          <button class="px-1 hover:underline">[□]</button>
          <button (click)="close.emit($event)" class="px-1 hover:underline">[x]</button>
        </div>
      </div>

      <ng-content></ng-content>

      @if (isDragOver && !isDragging) {
      <div class="absolute inset-0 bg-black/70 z-50 flex items-center justify-center border border-silver-300">
        <span class="text-silver-200 text-sm">[ drop to swap ]</span>
      </div>
      }
    </div>
  `
})
export class WindowTileComponent {
  @Input() window!: any;
  @Input() isActive = false;
  @Input() isDragging = false;
  @Input() isDragOver = false;

  @Output() focus = new EventEmitter<void>();
  @Output() dragStart = new EventEmitter<MouseEvent>();
  @Output() close = new EventEmitter<MouseEvent>();
}
