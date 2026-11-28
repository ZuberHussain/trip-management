import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NotificationService } from '../../../shared/services/notification.service';
import { FooterComponent } from '../footer/footer.component';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, TopbarComponent, SidebarComponent, FooterComponent],
  template: `
    <div class="atms-shell">
      <app-topbar
        [sidebarCollapsed]="sidebarCollapsed()"
        (toggleSidebar)="onToggleSidebar()"
      />

      <div class="atms-body">
        <app-sidebar
          [collapsed]="sidebarCollapsed()"
          [mobileOpen]="mobileSidebarOpen()"
          (closeMobile)="mobileSidebarOpen.set(false)"
        />

        <div class="atms-content-wrapper">
          <main class="atms-main-content" id="main-content">
            <router-outlet />
          </main>
          <app-footer />
        </div>
      </div>

      <!-- Toast Notifications Region -->
      @if (notifications.toasts().length > 0) {
        <div class="atms-toast-stack" role="region" aria-label="Notifications" aria-live="polite">
          @for (toast of notifications.toasts(); track toast.id) {
            <div class="atms-toast atms-toast-{{ toast.variant }}" role="alert">
              <div class="d-flex align-items-start gap-2">
                <i
                  class="bi mt-1"
                  [class.bi-check-circle-fill]="toast.variant === 'success'"
                  [class.bi-exclamation-octagon-fill]="toast.variant === 'error'"
                  [class.bi-exclamation-triangle-fill]="toast.variant === 'warning'"
                  [class.bi-info-circle-fill]="toast.variant === 'info'"
                  aria-hidden="true"
                ></i>
                <div class="flex-grow-1">
                  <div class="fw-semibold small">{{ toast.title }}</div>
                  <div class="small">{{ toast.message }}</div>
                </div>
                <button
                  type="button"
                  class="btn-close btn-sm"
                  aria-label="Dismiss notification"
                  (click)="notifications.dismiss(toast.id)"
                ></button>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .atms-shell {
        min-block-size: 100vh;
        display: flex;
        flex-direction: column;
      }

      .atms-body {
        display: flex;
        flex: 1;
        min-block-size: 0;
      }

      .atms-content-wrapper {
        flex: 1;
        min-inline-size: 0;
        display: flex;
        flex-direction: column;
      }

      .atms-main-content {
        flex: 1;
        padding-block: var(--atms-space-6);
        padding-inline: var(--atms-space-6);
      }

      @media (max-width: 767.98px) {
        .atms-main-content {
          padding-block: var(--atms-space-4);
          padding-inline: var(--atms-space-4);
        }
      }

      .atms-toast-stack {
        position: fixed;
        inset-block-end: var(--atms-space-4);
        inset-inline-end: var(--atms-space-4);
        z-index: 1080;
        display: flex;
        flex-direction: column;
        gap: var(--atms-space-2);
        inline-size: min(360px, calc(100vw - 2rem));
      }

      .atms-toast {
        background-color: var(--atms-surface);
        border: 1px solid var(--atms-border);
        border-inline-start-width: 4px;
        border-radius: var(--atms-radius-md);
        box-shadow: var(--atms-shadow-md);
        padding: var(--atms-space-3);
      }

      .atms-toast-success {
        border-inline-start-color: var(--atms-success);
      }

      .atms-toast-error {
        border-inline-start-color: var(--atms-danger);
      }

      .atms-toast-warning {
        border-inline-start-color: var(--atms-warning);
      }

      .atms-toast-info {
        border-inline-start-color: var(--atms-info);
      }
    `,
  ],
})
export class AppLayoutComponent {
  protected readonly notifications = inject(NotificationService);
  protected readonly sidebarCollapsed = signal(false);
  protected readonly mobileSidebarOpen = signal(false);

  protected onToggleSidebar(): void {
    if (typeof window !== 'undefined' && window.innerWidth < 992) {
      this.mobileSidebarOpen.update((open) => !open);
    } else {
      this.sidebarCollapsed.update((collapsed) => !collapsed);
    }
  }
}
