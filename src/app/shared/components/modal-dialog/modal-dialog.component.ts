import { Component, HostListener, input, output } from '@angular/core';

export type ModalSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-modal-dialog',
  standalone: true,
  template: `
    @if (open()) {
      <div
        class="atms-modal-backdrop"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="title()"
        (click)="onBackdropClick($event)"
      >
        <div class="atms-modal-dialog atms-modal-{{ size() }}" (click)="$event.stopPropagation()">
          <div class="atms-modal-header">
            <h2 class="h6 fw-semibold mb-0">{{ title() }}</h2>
            <button
              type="button"
              class="btn-close"
              aria-label="Close dialog"
              [disabled]="disableClose()"
              (click)="closed.emit()"
            ></button>
          </div>
          <div class="atms-modal-body">
            <ng-content />
          </div>
          @if (showFooter()) {
            <div class="atms-modal-footer">
              <ng-content select="[modal-footer]" />
            </div>
          }
        </div>
      </div>
    }
  `,
})
export class ModalDialogComponent {
  readonly open = input.required<boolean>();
  readonly title = input.required<string>();
  readonly size = input<ModalSize>('md');
  readonly showFooter = input<boolean>(true);
  readonly disableClose = input<boolean>(false);
  readonly closed = output<void>();

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open() && !this.disableClose()) {
      this.closed.emit();
    }
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget && !this.disableClose()) {
      this.closed.emit();
    }
  }
}
