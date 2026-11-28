import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="d-flex flex-column align-items-center justify-content-center py-5 px-3 text-center">
      <i class="bi {{ icon() }} fs-2 text-muted mb-2" aria-hidden="true"></i>
      <div class="fw-semibold text-dark mb-1">{{ title() }}</div>
      <p class="text-muted small mb-0" style="max-inline-size: 380px;">{{ message() }}</p>
      <div class="mt-3">
        <ng-content />
      </div>
    </div>
  `,
})
export class EmptyStateComponent {
  readonly title = input<string>('No records found');
  readonly message = input<string>('Adjust your search criteria or add a new record to get started.');
  readonly icon = input<string>('bi-inbox');
}
