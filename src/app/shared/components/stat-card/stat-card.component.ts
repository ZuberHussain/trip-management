import { Component, input } from '@angular/core';

export type StatTone = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  template: `
    <div class="atms-card p-3 h-100 atms-stat-card atms-stat-{{ tone() }}">
      <div class="d-flex align-items-start justify-content-between gap-2">
        <div class="min-w-0">
          <div class="atms-muted-label text-truncate">{{ label() }}</div>
          <div class="atms-stat-value mt-1 ltr-value">{{ value() }}</div>
        </div>
        @if (icon()) {
          <span class="atms-stat-icon atms-stat-icon-{{ tone() }}" aria-hidden="true">
            <i class="bi {{ icon() }}"></i>
          </span>
        }
      </div>
      @if (subtext()) {
        <div class="text-muted mt-2" style="font-size: 0.78rem;">{{ subtext() }}</div>
      }
    </div>
  `,
  styles: [
    `
      .atms-stat-card {
        border-inline-start-width: 3px;
      }
      .atms-stat-default {
        border-inline-start-color: var(--atms-border-strong);
      }
      .atms-stat-primary {
        border-inline-start-color: var(--atms-primary);
      }
      .atms-stat-success {
        border-inline-start-color: var(--atms-success);
      }
      .atms-stat-warning {
        border-inline-start-color: var(--atms-warning);
      }
      .atms-stat-danger {
        border-inline-start-color: var(--atms-danger);
      }
      .atms-stat-info {
        border-inline-start-color: var(--atms-info);
      }

      .atms-stat-value {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--atms-text);
        line-height: 1.2;
      }

      .atms-stat-icon {
        inline-size: 34px;
        block-size: 34px;
        border-radius: var(--atms-radius-md);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 1rem;
        flex-shrink: 0;
        background-color: var(--atms-surface-muted);
        color: var(--atms-text-secondary);
      }
      .atms-stat-icon-primary {
        background-color: var(--atms-primary-subtle);
        color: var(--atms-primary);
      }
      .atms-stat-icon-success {
        background-color: var(--atms-success-bg);
        color: var(--atms-success);
      }
      .atms-stat-icon-warning {
        background-color: var(--atms-warning-bg);
        color: var(--atms-warning);
      }
      .atms-stat-icon-danger {
        background-color: var(--atms-danger-bg);
        color: var(--atms-danger);
      }
      .atms-stat-icon-info {
        background-color: var(--atms-info-bg);
        color: var(--atms-info);
      }
    `,
  ],
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly subtext = input<string>();
  readonly icon = input<string>();
  readonly tone = input<StatTone>('default');
}
