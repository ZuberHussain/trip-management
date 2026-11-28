import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading-state',
  standalone: true,
  template: `
    <div class="d-flex flex-column align-items-center justify-content-center py-5 px-3 text-center" role="status">
      <div class="spinner-border text-primary mb-2" style="inline-size: 1.75rem; block-size: 1.75rem;" aria-hidden="true"></div>
      <div class="small text-muted">{{ message() }}</div>
    </div>
  `,
})
export class LoadingStateComponent {
  readonly message = input<string>('Loading data...');
}
