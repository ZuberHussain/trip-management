import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface BreadcrumbItem {
  readonly label: string;
  readonly route?: string;
}

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="atms-page-header">
      <div class="d-flex flex-wrap align-items-start justify-content-between gap-3">
        <div>
          @if (breadcrumbs().length > 0) {
            <nav aria-label="Breadcrumb" class="mb-1">
              <ol class="breadcrumb mb-0 small">
                @for (crumb of breadcrumbs(); track crumb.label; let last = $last) {
                  <li class="breadcrumb-item" [class.active]="last">
                    @if (crumb.route && !last) {
                      <a [routerLink]="crumb.route" class="text-decoration-none">{{ crumb.label }}</a>
                    } @else {
                      <span>{{ crumb.label }}</span>
                    }
                  </li>
                }
              </ol>
            </nav>
          }
          <h1 class="h4 fw-semibold text-dark mb-1">{{ title() }}</h1>
          @if (subtitle()) {
            <p class="text-muted small mb-0">{{ subtitle() }}</p>
          }
        </div>
        <div class="d-flex flex-wrap align-items-center gap-2">
          <ng-content />
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .atms-page-header {
        margin-block-end: var(--atms-space-4);
        padding-block-end: var(--atms-space-3);
        border-block-end: 1px solid var(--atms-border);
      }
    `,
  ],
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly breadcrumbs = input<readonly BreadcrumbItem[]>([]);
}
