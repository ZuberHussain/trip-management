import {
  Directive,
  EmbeddedViewRef,
  TemplateRef,
  ViewContainerRef,
  effect,
  inject,
  input,
} from '@angular/core';
import { PermissionCode } from '../../core/auth/permission.constants';
import { PermissionService } from '../../core/auth/permission.service';

/**
 * Structural directive that renders host element only when user holds the required permission(s).
 * Usage:
 *   *hasPermission="'Trip.Create'"
 *   *hasPermission="['Trip.Create', 'Trip.Update']"
 */
@Directive({
  selector: '[hasPermission]',
  standalone: true,
})
export class HasPermissionDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly permissionService = inject(PermissionService);

  readonly hasPermission = input.required<PermissionCode | readonly PermissionCode[]>();
  readonly hasPermissionMode = input<'any' | 'all'>('any');

  private viewRef: EmbeddedViewRef<unknown> | null = null;

  constructor() {
    effect(() => {
      const required = this.hasPermission();
      const mode = this.hasPermissionMode();
      const codes = Array.isArray(required) ? required : [required];
      const allowed =
        mode === 'all'
          ? this.permissionService.hasAllPermissions(codes)
          : this.permissionService.hasAnyPermission(codes);

      if (allowed && !this.viewRef) {
        this.viewRef = this.viewContainer.createEmbeddedView(this.templateRef);
      } else if (!allowed && this.viewRef) {
        this.viewContainer.clear();
        this.viewRef = null;
      }
    });
  }
}
