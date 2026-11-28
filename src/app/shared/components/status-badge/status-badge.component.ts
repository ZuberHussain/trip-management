import { Component, computed, input } from '@angular/core';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'primary';

interface StatusVisual {
  readonly label: string;
  readonly icon: string;
  readonly tone: BadgeTone;
}

const STATUS_MAP: Record<string, StatusVisual> = {
  Draft: { label: 'Draft', icon: 'bi-pencil-square', tone: 'neutral' },
  Open: { label: 'Open', icon: 'bi-unlock', tone: 'success' },
  Closed: { label: 'Closed', icon: 'bi-lock', tone: 'info' },
  Pending: { label: 'Pending', icon: 'bi-hourglass-split', tone: 'neutral' },
  InProgress: { label: 'In Progress', icon: 'bi-arrow-repeat', tone: 'warning' },
  Completed: { label: 'Completed', icon: 'bi-check-circle', tone: 'success' },
  Registered: { label: 'Registered', icon: 'bi-person-check', tone: 'success' },
  Withdrawn: { label: 'Withdrawn', icon: 'bi-x-circle', tone: 'danger' },
  Available: { label: 'Attached', icon: 'bi-file-earmark-pdf', tone: 'success' },
  Missing: { label: 'None', icon: 'bi-dash-circle', tone: 'neutral' },
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span class="atms-badge atms-badge-{{ visual().tone }}">
      <i class="bi {{ visual().icon }}" aria-hidden="true"></i>
      <span>{{ visual().label }}</span>
    </span>
  `,
  styles: [
    `
      .atms-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding-block: 0.2rem;
        padding-inline: 0.55rem;
        border-radius: var(--atms-radius-sm);
        font-size: 0.78rem;
        font-weight: 500;
        border: 1px solid transparent;
        white-space: nowrap;
      }

      .atms-badge-neutral {
        background-color: var(--atms-surface-muted);
        color: var(--atms-text-secondary);
        border-color: var(--atms-border-strong);
      }

      .atms-badge-primary {
        background-color: var(--atms-primary-subtle);
        color: var(--atms-primary);
        border-color: var(--atms-primary-border);
      }

      .atms-badge-success {
        background-color: var(--atms-success-bg);
        color: var(--atms-success);
        border-color: var(--atms-success-border);
      }

      .atms-badge-warning {
        background-color: var(--atms-warning-bg);
        color: var(--atms-warning);
        border-color: var(--atms-warning-border);
      }

      .atms-badge-danger {
        background-color: var(--atms-danger-bg);
        color: var(--atms-danger);
        border-color: var(--atms-danger-border);
      }

      .atms-badge-info {
        background-color: var(--atms-info-bg);
        color: var(--atms-info);
        border-color: var(--atms-info-border);
      }
    `,
  ],
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();
  readonly customLabel = input<string>();
  readonly toneOverride = input<BadgeTone>();

  protected readonly visual = computed<StatusVisual>(() => {
    const raw = this.status();
    const mapped = STATUS_MAP[raw] ?? {
      label: raw,
      icon: 'bi-dot',
      tone: 'neutral' as BadgeTone,
    };
    return {
      label: this.customLabel() ?? mapped.label,
      icon: mapped.icon,
      tone: this.toneOverride() ?? mapped.tone,
    };
  });
}
