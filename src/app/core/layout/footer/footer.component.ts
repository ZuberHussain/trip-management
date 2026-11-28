import { Component, inject } from '@angular/core';
import { API_CONFIG } from '../../config/api.config';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="atms-footer">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 small text-muted">
        <span>Annual Trip Management System (ATMS) &copy; 2026</span>
        <div class="d-flex align-items-center gap-3">
          <span class="ltr-value">v{{ apiConfig.version }}</span>
          <span class="badge text-bg-light border">
            {{ apiConfig.useMockProviders ? 'Frontend Mock Mode' : 'API Connected' }}
          </span>
        </div>
      </div>
    </footer>
  `,
  styles: [
    `
      .atms-footer {
        background-color: var(--atms-surface);
        border-block-start: 1px solid var(--atms-border);
        padding-block: var(--atms-space-3);
        padding-inline: var(--atms-space-6);
      }
    `,
  ],
})
export class FooterComponent {
  protected readonly apiConfig = inject(API_CONFIG);
}
