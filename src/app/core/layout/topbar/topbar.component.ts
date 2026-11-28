import { Component, HostListener, inject, input, output, signal } from '@angular/core';
import { AuthService } from '../../auth/auth.service';
import { NotificationService } from '../../../shared/services/notification.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  template: `
    <header class="atms-topbar">
      <div class="d-flex align-items-center gap-3">
        <button
          type="button"
          class="btn btn-sm btn-outline-secondary atms-icon-btn"
          (click)="toggleSidebar.emit()"
          [attr.aria-label]="sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
          [attr.aria-expanded]="!sidebarCollapsed()"
          title="Toggle navigation"
        >
          <i class="bi bi-list fs-5" aria-hidden="true"></i>
        </button>

        <div class="d-flex align-items-center gap-2">
          <span class="atms-brand-mark" aria-hidden="true">
            <i class="bi bi-compass"></i>
          </span>
          <div class="d-flex flex-column lh-sm">
            <span class="fw-semibold text-dark atms-brand-title">Annual Trip Management</span>
            <span class="text-muted atms-brand-sub d-none d-sm-inline">Enterprise Operations Console</span>
          </div>
        </div>
      </div>

      <div class="d-flex align-items-center gap-2">
        <!-- Mock Role Switcher for Frontend Testing -->
        <div class="position-relative">
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary d-flex align-items-center gap-2"
            (click)="toggleMenu('role', $event)"
            aria-haspopup="menu"
            [attr.aria-expanded]="openMenu() === 'role'"
            title="Switch mock user role"
          >
            <i class="bi bi-shield-lock" aria-hidden="true"></i>
            <span class="d-none d-md-inline">{{ currentUser()?.roleLabel ?? 'Role' }}</span>
            <i class="bi bi-chevron-down small" aria-hidden="true"></i>
          </button>

          @if (openMenu() === 'role') {
            <div class="atms-dropdown-menu atms-dropdown-menu-lg" role="menu">
              <div class="px-3 py-2 border-bottom">
                <div class="fw-semibold small text-dark">Switch Mock Permission Profile</div>
                <div class="text-muted" style="font-size: 0.75rem;">
                  Frontend-only testing switcher
                </div>
              </div>
              @for (profile of authService.mockProfiles; track profile.user.id) {
                <button
                  type="button"
                  role="menuitem"
                  class="atms-dropdown-item"
                  [class.active]="profile.user.id === currentUser()?.id"
                  (click)="switchUser(profile.user.id)"
                >
                  <div class="d-flex align-items-center justify-content-between gap-2">
                    <span class="fw-medium">{{ profile.user.displayName }}</span>
                    <span class="badge text-bg-light border">{{ profile.user.roles[0] }}</span>
                  </div>
                  <div class="text-muted mt-1" style="font-size: 0.75rem; white-space: normal;">
                    {{ profile.scenarioDescription }}
                  </div>
                </button>
              }
            </div>
          }
        </div>

        <!-- Notification Placeholder -->
        <div class="position-relative">
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary atms-icon-btn position-relative"
            (click)="toggleMenu('notifications', $event)"
            aria-label="Notifications"
            [attr.aria-expanded]="openMenu() === 'notifications'"
            title="Notifications (placeholder)"
          >
            <i class="bi bi-bell" aria-hidden="true"></i>
          </button>

          @if (openMenu() === 'notifications') {
            <div class="atms-dropdown-menu atms-dropdown-menu-md" role="dialog" aria-label="Notifications">
              <div class="px-3 py-2 border-bottom d-flex justify-content-between align-items-center">
                <span class="fw-semibold small">Notifications</span>
                <span class="badge text-bg-secondary">Placeholder</span>
              </div>
              <div class="p-3 text-center text-muted small">
                <i class="bi bi-bell-slash d-block fs-4 mb-1" aria-hidden="true"></i>
                Notification delivery is deferred to backend integration.
              </div>
            </div>
          }
        </div>

        <!-- Logged-in User Menu -->
        @if (currentUser(); as user) {
          <div class="position-relative">
            <button
              type="button"
              class="btn btn-sm btn-light border d-flex align-items-center gap-2"
              (click)="toggleMenu('user', $event)"
              aria-haspopup="menu"
              [attr.aria-expanded]="openMenu() === 'user'"
            >
              <span class="atms-avatar" aria-hidden="true">
                {{ user.displayName.charAt(0) }}
              </span>
              <span class="d-none d-lg-inline text-start">
                <span class="d-block small fw-medium lh-1">{{ user.displayName }}</span>
                <span class="d-block text-muted ltr-value" style="font-size: 0.72rem;">
                  {{ user.employeeId }}
                </span>
              </span>
              <i class="bi bi-chevron-down small" aria-hidden="true"></i>
            </button>

            @if (openMenu() === 'user') {
              <div class="atms-dropdown-menu" role="menu">
                <div class="px-3 py-2 border-bottom">
                  <div class="fw-semibold small">{{ user.displayName }}</div>
                  <div class="text-muted small ltr-value">{{ user.email }}</div>
                  <div class="text-muted mt-1" style="font-size: 0.75rem;">
                    Role: {{ user.roleLabel }} ({{ user.permissions.length }} permissions)
                  </div>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  class="atms-dropdown-item text-danger d-flex align-items-center gap-2"
                  (click)="logout()"
                >
                  <i class="bi bi-box-arrow-right bi-flip-rtl" aria-hidden="true"></i>
                  <span>Sign Out</span>
                </button>
              </div>
            }
          </div>
        }
      </div>
    </header>
  `,
  styles: [
    `
      .atms-topbar {
        block-size: var(--atms-topbar-height);
        background-color: var(--atms-surface);
        border-block-end: 1px solid var(--atms-border);
        padding-inline: var(--atms-space-4);
        display: flex;
        align-items: center;
        justify-content: space-between;
        position: sticky;
        inset-block-start: 0;
        z-index: 1030;
      }

      .atms-icon-btn {
        inline-size: 34px;
        block-size: 34px;
        padding: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .atms-brand-mark {
        inline-size: 32px;
        block-size: 32px;
        border-radius: var(--atms-radius-md);
        background-color: var(--atms-primary);
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 1rem;
      }

      .atms-brand-title {
        font-size: 0.9375rem;
      }

      .atms-brand-sub {
        font-size: 0.72rem;
      }

      .atms-avatar {
        inline-size: 24px;
        block-size: 24px;
        border-radius: var(--atms-radius-sm);
        background-color: var(--atms-primary-subtle);
        color: var(--atms-primary);
        font-weight: 600;
        font-size: 0.78rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .atms-dropdown-menu {
        position: absolute;
        inset-block-start: calc(100% + 6px);
        inset-inline-end: 0;
        min-inline-size: 230px;
        background-color: var(--atms-surface);
        border: 1px solid var(--atms-border);
        border-radius: var(--atms-radius-lg);
        box-shadow: var(--atms-shadow-md);
        z-index: 1040;
        overflow: hidden;
      }

      .atms-dropdown-menu-md {
        min-inline-size: 270px;
      }

      .atms-dropdown-menu-lg {
        min-inline-size: 310px;
      }

      .atms-dropdown-item {
        display: block;
        inline-size: 100%;
        text-align: start;
        background: transparent;
        border: 0;
        border-block-end: 1px solid var(--atms-border);
        padding-block: var(--atms-space-2);
        padding-inline: var(--atms-space-3);
        font-size: 0.85rem;
        color: var(--atms-text);
        cursor: pointer;
      }

      .atms-dropdown-item:last-child {
        border-block-end: 0;
      }

      .atms-dropdown-item:hover {
        background-color: var(--atms-surface-muted);
      }

      .atms-dropdown-item.active {
        background-color: var(--atms-primary-subtle);
      }
    `,
  ],
})
export class TopbarComponent {
  protected readonly authService = inject(AuthService);
  private readonly notifications = inject(NotificationService);

  readonly sidebarCollapsed = input<boolean>(false);
  readonly toggleSidebar = output<void>();

  protected readonly currentUser = this.authService.currentUser;
  protected readonly openMenu = signal<'role' | 'notifications' | 'user' | null>(null);

  @HostListener('document:click')
  onDocumentClick(): void {
    this.openMenu.set(null);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.openMenu.set(null);
  }

  protected toggleMenu(menu: 'role' | 'notifications' | 'user', event: MouseEvent): void {
    event.stopPropagation();
    this.openMenu.update((current) => (current === menu ? null : menu));
  }

  protected switchUser(userId: string): void {
    this.authService.loginAsMockUser(userId);
    const user = this.authService.currentUser();
    this.openMenu.set(null);
    if (user) {
      this.notifications.showInfo(`Signed in as ${user.displayName} (${user.roleLabel}).`, 'Profile Switched');
    }
  }

  protected logout(): void {
    this.openMenu.set(null);
    this.authService.logout();
  }
}
