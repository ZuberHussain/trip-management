import { Component, ElementRef, HostListener, computed, inject, input, signal } from '@angular/core';
import { PermissionService } from '../../../core/auth/permission.service';
import { TableActionItem } from '../../models/table-column.model';

@Component({
  selector: 'app-action-dropdown',
  standalone: true,
  template: `
    @if (visibleActions().length > 0) {
      <div class="position-relative d-inline-block">
        <button
          type="button"
          class="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
          (click)="toggle($event)"
          aria-haspopup="menu"
          [attr.aria-expanded]="open()"
          aria-label="Row actions"
        >
          <span>Actions</span>
          <i class="bi bi-chevron-down small" aria-hidden="true"></i>
        </button>

        @if (open()) {
          <div class="atms-action-menu" role="menu">
            @for (action of visibleActions(); track action.id) {
              <button
                type="button"
                role="menuitem"
                class="atms-action-item"
                [class.text-danger]="action.variant === 'danger'"
                [class.text-primary]="action.variant === 'primary'"
                [class.text-success]="action.variant === 'success'"
                [disabled]="action.isDisabled ? action.isDisabled(row()) : false"
                (click)="execute(action, $event)"
              >
                @if (action.icon) {
                  <i class="bi {{ action.icon }} me-2" aria-hidden="true"></i>
                }
                <span>{{ action.label }}</span>
              </button>
            }
          </div>
        }
      </div>
    } @else {
      <span class="text-muted small">View only</span>
    }
  `,
  styles: [
    `
      .atms-action-menu {
        position: absolute;
        inset-block-start: calc(100% + 4px);
        inset-inline-end: 0;
        min-inline-size: 195px;
        background-color: var(--atms-surface);
        border: 1px solid var(--atms-border-strong);
        border-radius: var(--atms-radius-md);
        box-shadow: var(--atms-shadow-md);
        z-index: 1050;
        overflow: hidden;
      }

      .atms-action-item {
        display: flex;
        align-items: center;
        inline-size: 100%;
        text-align: start;
        background: transparent;
        border: 0;
        border-block-end: 1px solid var(--atms-border);
        padding-block: 0.45rem;
        padding-inline: 0.75rem;
        font-size: 0.84rem;
        color: var(--atms-text);
        cursor: pointer;
        white-space: nowrap;
      }

      .atms-action-item:last-child {
        border-block-end: 0;
      }

      .atms-action-item:hover:not(:disabled) {
        background-color: var(--atms-surface-muted);
      }

      .atms-action-item:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
    `,
  ],
})
export class ActionDropdownComponent<T> {
  private readonly permissionService = inject(PermissionService);
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  readonly row = input.required<T>();
  readonly actions = input.required<readonly TableActionItem<T>[]>();

  protected readonly open = signal<boolean>(false);

  protected readonly visibleActions = computed(() => {
    const currentRow = this.row();
    return this.actions().filter((action) => {
      const hasPerm =
        !action.requiredPermissions ||
        action.requiredPermissions.length === 0 ||
        this.permissionService.hasAnyPermission(action.requiredPermissions);
      if (!hasPerm) {
        return false;
      }
      return action.isVisible ? action.isVisible(currentRow) : true;
    });
  });

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.open.set(false);
  }

  protected toggle(event: MouseEvent): void {
    event.stopPropagation();
    this.open.update((val) => !val);
  }

  protected execute(action: TableActionItem<T>, event: MouseEvent): void {
    event.stopPropagation();
    this.open.set(false);
    action.handler(this.row());
  }
}
