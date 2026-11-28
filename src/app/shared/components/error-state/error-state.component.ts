import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-error-state',
  standalone: true,
  template: `
    <div class="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-3 mb-0" role="alert">
      <div class="d-flex align-items-center gap-2">
        <i class="bi bi-exclamation-octagon-fill fs-5" aria-hidden="true"></i>
        <div>
          <div class="fw-semibold small">{{ title() }}</div>
          <div class="small">{{ message() }}</div>
        </div>
      </div>
      @if (showRetry()) {
        <button type="button" class="btn btn-sm btn-outline-danger" (click)="retry.emit()">
          <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>
          Retry
        </button>
      }
    </div>
  `,
})
export class ErrorStateComponent {
  readonly title = input<string>('Unable to load data');
  readonly message = input<string>('An error occurred while retrieving records.');
  readonly showRetry = input<boolean>(true);
  readonly retry = output<void>();
}
