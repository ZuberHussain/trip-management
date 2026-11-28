import { Injectable, computed, signal } from '@angular/core';
import { PermissionCode } from './permission.constants';

/**
 * Centralized reactive permission store.
 * Frontend permission checks are for UX only; backend authorization is mandatory.
 */
@Injectable({ providedIn: 'root' })
export class PermissionService {
  private readonly permissionSetSignal = signal<ReadonlySet<string>>(new Set());
  private readonly loadedSignal = signal<boolean>(false);

  readonly permissions = this.permissionSetSignal.asReadonly();
  readonly isLoaded = this.loadedSignal.asReadonly();
  readonly count = computed(() => this.permissionSetSignal().size);

  setPermissions(codes: readonly string[]): void {
    this.permissionSetSignal.set(new Set(codes));
    this.loadedSignal.set(true);
  }

  clearPermissions(): void {
    this.permissionSetSignal.set(new Set());
    this.loadedSignal.set(false);
  }

  hasPermission(code: PermissionCode | string): boolean {
    return this.permissionSetSignal().has(code);
  }

  hasAnyPermission(codes: readonly (PermissionCode | string)[]): boolean {
    if (codes.length === 0) {
      return true;
    }
    const current = this.permissionSetSignal();
    return codes.some((code) => current.has(code));
  }

  hasAllPermissions(codes: readonly (PermissionCode | string)[]): boolean {
    if (codes.length === 0) {
      return true;
    }
    const current = this.permissionSetSignal();
    return codes.every((code) => current.has(code));
  }
}
