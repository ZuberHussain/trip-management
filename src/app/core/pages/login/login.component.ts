import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import { NAVIGATION_ITEMS } from '../../config/navigation.config';
import { PermissionService } from '../../auth/permission.service';

@Component({
  selector: 'app-login',
  standalone: true,
  template: `
    <div class="atms-login-page">
      <div class="atms-login-card atms-card p-4 p-md-5">
        <div class="d-flex align-items-center gap-3 mb-4">
          <span class="atms-login-logo" aria-hidden="true">
            <i class="bi bi-compass"></i>
          </span>
          <div>
            <h1 class="h4 fw-semibold mb-1">Annual Trip Management System</h1>
            <p class="text-muted small mb-0">
              Select a mock user profile to verify permission-driven navigation and state controls.
            </p>
          </div>
        </div>

        @if (errorMessage()) {
          <div class="alert alert-danger py-2 small" role="alert">
            {{ errorMessage() }}
          </div>
        }

        <div class="d-flex flex-column gap-2 mb-4">
          @for (profile of authService.mockProfiles; track profile.user.id) {
            <button
              type="button"
              class="btn text-start border p-3 d-flex justify-content-between align-items-start gap-3"
              [class.border-primary]="selectedUserId() === profile.user.id"
              [class.bg-light]="selectedUserId() === profile.user.id"
              (click)="selectedUserId.set(profile.user.id)"
            >
              <div>
                <div class="fw-semibold text-dark">
                  {{ profile.user.displayName }}
                  <span class="badge text-bg-secondary ms-2">{{ profile.user.roles[0] }}</span>
                </div>
                <div class="text-muted small mt-1">{{ profile.scenarioDescription }}</div>
                <div class="text-muted mt-1 ltr-value" style="font-size: 0.78rem;">
                  {{ profile.user.email }} &middot; {{ profile.user.permissions.length }} permissions
                </div>
              </div>
              <i
                class="bi"
                [class.bi-check-circle-fill]="selectedUserId() === profile.user.id"
                [class.text-primary]="selectedUserId() === profile.user.id"
                [class.bi-circle]="selectedUserId() !== profile.user.id"
                aria-hidden="true"
              ></i>
            </button>
          }
        </div>

        <button
          type="button"
          class="btn btn-primary w-100"
          [disabled]="!selectedUserId()"
          (click)="signIn()"
        >
          <i class="bi bi-box-arrow-in-right bi-flip-rtl me-1" aria-hidden="true"></i>
          Sign In with Selected Profile
        </button>
      </div>
    </div>
  `,
  styles: [
    `
      .atms-login-page {
        min-block-size: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: var(--atms-space-4);
        background-color: var(--atms-bg);
      }

      .atms-login-card {
        inline-size: 100%;
        max-inline-size: 560px;
      }

      .atms-login-logo {
        inline-size: 44px;
        block-size: 44px;
        border-radius: var(--atms-radius-md);
        background-color: var(--atms-primary);
        color: #ffffff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 1.3rem;
        flex-shrink: 0;
      }
    `,
  ],
})
export class LoginComponent {
  protected readonly authService = inject(AuthService);
  private readonly permissionService = inject(PermissionService);
  private readonly router = inject(Router);

  protected readonly selectedUserId = signal<string>(this.authService.mockProfiles[0].user.id);
  protected readonly errorMessage = signal<string | null>(null);

  protected signIn(): void {
    const ok = this.authService.loginAsMockUser(this.selectedUserId());
    if (!ok) {
      this.errorMessage.set('Selected mock profile could not be loaded.');
      return;
    }

    const firstAllowed = NAVIGATION_ITEMS.find((item) =>
      this.permissionService.hasAnyPermission(item.requiredPermissions),
    );
    void this.router.navigate([firstAllowed?.route ?? '/dashboard']);
  }
}
