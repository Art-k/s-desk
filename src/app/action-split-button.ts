import {ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, input, signal} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';

export interface ActionItem {
  label: string;
  icon: string;
  handler?: () => void;
  routerLink?: string | unknown[];
  danger?: boolean;
}

@Component({
  selector: 'app-action-split-button',
  imports: [MatIconModule, RouterLink],
  template: `
    <div class="inline-flex items-center shadow-sm rounded-lg border border-stone-200 bg-white overflow-hidden">
      @if (actions().length > 0) {
        @let primary = actions()[0];
        
        <!-- Primary Action -->
        @if (primary.routerLink) {
          <a
            [routerLink]="primary.routerLink"
            class="flex items-center gap-1.5 px-3 h-9 text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors border-r border-stone-200"
            [title]="primary.label"
          >
            <mat-icon class="text-lg">{{ primary.icon }}</mat-icon>
            <span class="hidden sm:inline">{{ primary.label }}</span>
          </a>
        } @else {
          <button
            (click)="primary.handler?.()"
            class="flex items-center gap-1.5 px-3 h-9 text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors border-r border-stone-200"
            [title]="primary.label"
          >
            <mat-icon class="text-lg">{{ primary.icon }}</mat-icon>
            <span class="hidden sm:inline">{{ primary.label }}</span>
          </button>
        }

        <!-- Dropdown Trigger -->
        @if (actions().length > 1) {
          <div class="relative">
            <button
              (click)="toggleDropdown($event)"
              class="flex items-center justify-center w-8 h-9 text-stone-500 hover:bg-stone-50 transition-colors"
              [class.bg-stone-50]="isOpen()"
            >
              <mat-icon class="text-lg transition-transform duration-200" [class.rotate-180]="isOpen()">
                keyboard_arrow_down
              </mat-icon>
            </button>

            <!-- Dropdown Menu -->
            @if (isOpen()) {
              <div
                class="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-xl border border-black/5 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
              >
                @for (action of actions().slice(1); track action.label) {
                  @if (action.routerLink) {
                    <a
                      [routerLink]="action.routerLink"
                      (click)="isOpen.set(false)"
                      class="flex items-center gap-2 px-3 py-2 text-xs font-medium transition-colors"
                      [class.text-red-600]="action.danger"
                      [class.hover:bg-red-50]="action.danger"
                      [class.text-stone-700]="!action.danger"
                      [class.hover:bg-stone-50]="!action.danger"
                    >
                      <mat-icon class="text-lg opacity-70">{{ action.icon }}</mat-icon>
                      {{ action.label }}
                    </a>
                  } @else {
                    <button
                      (click)="handleAction(action)"
                      class="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium transition-colors text-left"
                      [class.text-red-600]="action.danger"
                      [class.hover:bg-red-50]="action.danger"
                      [class.text-stone-700]="!action.danger"
                      [class.hover:bg-stone-50]="!action.danger"
                    >
                      <mat-icon class="text-lg opacity-70">{{ action.icon }}</mat-icon>
                      {{ action.label }}
                    </button>
                  }
                }
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [`
    :host {
      display: inline-block;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionSplitButton {
  private elementRef = inject(ElementRef);
  actions = input<ActionItem[]>([]);
  isOpen = signal(false);

  toggleDropdown(event: Event) {
    event.stopPropagation();
    this.isOpen.update(v => !v);
  }

  handleAction(action: ActionItem) {
    action.handler?.();
    this.isOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }
}
