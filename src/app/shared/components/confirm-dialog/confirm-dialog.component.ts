import { Component, input, output } from '@angular/core';
import { ModalDialogComponent } from '../modal-dialog/modal-dialog.component';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [ModalDialogComponent],
  template: `
    <app-modal-dialog
      [open]="open()"
      [title]="title()"
      size="sm"
      [disableClose]="loading()"
      (closed)="cancelled.emit()"
    >
      <p class="mb-2 text-dark">{{ message() }}</p>
      @if (warningNote()) {
        <div class="alert alert-warning py-2 px-3 small mb-0 d-flex align-items-start gap-2">
          <i class="bi bi-exclamation-triangle-fill mt-1" aria-hidden="true"></i>
          <span>{{ warningNote() }}</span>
        </div>
      }

      <ng-container modal-footer>
        <button
          type="button"
          class="btn btn-sm btn-outline-secondary"
          [disabled]="loading()"
          (click)="cancelled.emit()"
        >
          {{ cancelLabel() }}
        </button>
        <button
          type="button"
          class="btn btn-sm"
          [class.btn-primary]="variant() === 'primary'"
          [class.btn-danger]="variant() === 'danger'"
          [class.btn-warning]="variant() === 'warning'"
          [class.btn-success]="variant() === 'success'"
          [disabled]="loading()"
          (click)="confirmed.emit()"
        >
          @if (loading()) {
            <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
          }
          {{ confirmLabel() }}
        </button>
      </ng-container>
    </app-modal-dialog>
  `,
})
export class ConfirmDialogComponent {
  readonly open = input.required<boolean>();
  readonly title = input<string>('Confirm Action');
  readonly message = input.required<string>();
  readonly warningNote = input<string>();
  readonly confirmLabel = input<string>('Confirm');
  readonly cancelLabel = input<string>('Cancel');
  readonly variant = input<'primary' | 'danger' | 'warning' | 'success'>('primary');
  readonly loading = input<boolean>(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
