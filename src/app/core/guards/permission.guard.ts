import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PermissionCode } from '../auth/permission.constants';
import { PermissionService } from '../auth/permission.service';

export interface PermissionRouteData {
  permissions?: readonly PermissionCode[];
  permissionMode?: 'any' | 'all';
}

/**
 * Blocks direct URL navigation when the current session lacks required permissions.
 */
export const permissionGuard: CanActivateFn = (route) => {
  const permissionService = inject(PermissionService);
  const router = inject(Router);

  const data = route.data as PermissionRouteData | undefined;
  const required = data?.permissions ?? [];

  if (required.length === 0) {
    return true;
  }

  if (!permissionService.isLoaded()) {
    return router.createUrlTree(['/login']);
  }

  const mode = data?.permissionMode ?? 'any';
  const allowed =
    mode === 'all'
      ? permissionService.hasAllPermissions(required)
      : permissionService.hasAnyPermission(required);

  return allowed ? true : router.createUrlTree(['/access-denied']);
};
