import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PermissionService } from '../../auth/permission.service';
import { NAVIGATION_ITEMS } from '../../config/navigation.config';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    @if (mobileOpen()) {
      <div class="atms-sidebar-backdrop d-lg-none" (click)="closeMobile.emit()" aria-hidden="true"></div>
    }

    <aside
      class="atms-sidebar"
      [class.collapsed]="collapsed()"
      [class.mobile-open]="mobileOpen()"
      aria-label="Primary navigation"
    >
      <div class="atms-sidebar-header d-lg-none">
        <span class="fw-semibold small text-secondary">Navigation</span>
        <button
          type="button"
          class="btn-close"
          aria-label="Close navigation"
          (click)="closeMobile.emit()"
        ></button>
      </div>

      <nav class="atms-sidebar-nav">
        @for (item of visibleItems(); track item.id) {
          <a
            [routerLink]="item.route"
            routerLinkActive="active"
            class="atms-nav-link"
            [title]="collapsed() ? item.label : ''"
            (click)="closeMobile.emit()"
          >
            <i class="bi {{ item.icon }} atms-nav-icon" aria-hidden="true"></i>
            @if (!collapsed()) {
              <span class="atms-nav-label">{{ item.label }}</span>
            }
          </a>
        } @empty {
          <div class="p-3 text-muted small">
            No modules are permitted for this profile.
          </div>
        }
      </nav>

      <div class="atms-sidebar-meta">
        @if (!collapsed()) {
          <div class="text-muted" style="font-size: 0.75rem;">
            <div class="fw-medium text-secondary">Direction: RTL (English)</div>
            <div>Active permissions: {{ permissionCount() }}</div>
          </div>
        } @else {
          <div class="text-center text-muted" title="Active permissions: {{ permissionCount() }}">
            <i class="bi bi-shield-check" aria-hidden="true"></i>
          </div>
        }
      </div>
    </aside>
  `,
  styles: [
    `
      .atms-sidebar {
        inline-size: var(--atms-sidebar-width);
        background-color: var(--atms-surface);
        border-inline-end: 1px solid var(--atms-border);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        flex-shrink: 0;
        transition: inline-size 0.15s ease;
        min-block-size: calc(100vh - var(--atms-topbar-height));
      }

      .atms-sidebar.collapsed {
        inline-size: var(--atms-sidebar-collapsed-width);
      }

      .atms-sidebar-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-block: var(--atms-space-3);
        padding-inline: var(--atms-space-4);
        border-block-end: 1px solid var(--atms-border);
      }

      .atms-sidebar-nav {
        padding: var(--atms-space-3);
        display: flex;
        flex-direction: column;
        gap: var(--atms-space-1);
        flex: 1;
      }

      .atms-nav-link {
        display: flex;
        align-items: center;
        gap: var(--atms-space-3);
        padding-block: 0.6rem;
        padding-inline: 0.75rem;
        border-radius: var(--atms-radius-md);
        color: var(--atms-text-secondary);
        text-decoration: none;
        font-size: 0.875rem;
        font-weight: 500;
        border: 1px solid transparent;
        transition: background-color 0.12s ease, color 0.12s ease;
      }

      .atms-sidebar.collapsed .atms-nav-link {
        justify-content: center;
        padding-inline: 0.5rem;
      }

      .atms-nav-link:hover {
        background-color: var(--atms-surface-muted);
        color: var(--atms-text);
      }

      .atms-nav-link.active {
        background-color: var(--atms-primary-subtle);
        color: var(--atms-primary);
        border-color: var(--atms-primary-border);
        font-weight: 600;
      }

      .atms-nav-icon {
        font-size: 1.05rem;
        flex-shrink: 0;
      }

      .atms-nav-label {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .atms-sidebar-meta {
        padding: var(--atms-space-3) var(--atms-space-4);
        border-block-start: 1px solid var(--atms-border);
        background-color: var(--atms-surface-muted);
      }

      .atms-sidebar-backdrop {
        position: fixed;
        inset: 0;
        background-color: rgba(15, 23, 42, 0.4);
        z-index: 1035;
      }

      @media (max-width: 991.98px) {
        .atms-sidebar {
          position: fixed;
          inset-block-start: 0;
          inset-block-end: 0;
          inset-inline-start: 0;
          z-index: 1040;
          inline-size: var(--atms-sidebar-width);
          transform: translateX(100%);
          transition: transform 0.2s ease;
        }

        .atms-sidebar.mobile-open {
          transform: translateX(0);
        }
      }
    `,
  ],
})
export class SidebarComponent {
  private readonly permissionService = inject(PermissionService);

  readonly collapsed = input<boolean>(false);
  readonly mobileOpen = input<boolean>(false);
  readonly closeMobile = output<void>();

  protected readonly permissionCount = this.permissionService.count;

  protected readonly visibleItems = computed(() =>
    NAVIGATION_ITEMS.filter((item) =>
      this.permissionService.hasAnyPermission(item.requiredPermissions),
    ),
  );
}
