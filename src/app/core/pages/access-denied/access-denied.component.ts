import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PermissionService } from '../../auth/permission.service';
import { NAVIGATION_ITEMS } from '../../config/navigation.config';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="atms-card p-5 text-center mx-auto my-4" style="max-inline-size: 520px;">
      <div class="text-danger mb-3">
        <i class="bi bi-shield-exclamation fs-1" aria-hidden="true"></i>
      </div>
      <h1 class="h5 fw-semibold mb-2">Access Restricted</h1>
      <p class="text-muted small mb-4">
        Your current profile does not hold the required permission to view this page.
        Switch profile in the top bar or return to an authorized module.
      </p>
      <a [routerLink]="fallbackRoute()" class="btn btn-primary btn-sm">
        <i class="bi bi-arrow-left bi-flip-rtl me-1" aria-hidden="true"></i>
        Return to Authorized Page
      </a>
    </div>
  `,
})
export class AccessDeniedComponent {
  private readonly permissionService = inject(PermissionService);

  protected readonly fallbackRoute = computed(() => {
    const allowed = NAVIGATION_ITEMS.find((item) =>
      this.permissionService.hasAnyPermission(item.requiredPermissions),
    );
    return allowed?.route ?? '/login';
  });
}
