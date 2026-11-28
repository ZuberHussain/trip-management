import { PermissionCode } from './permission.constants';

export interface AuthUser {
  readonly id: string;
  readonly username: string;
  readonly displayName: string;
  readonly employeeId: string;
  readonly email: string;
  readonly roleLabel: string;
  readonly roles: readonly string[];
  readonly permissions: readonly PermissionCode[];
}

export interface MockAuthProfile {
  readonly user: AuthUser;
  readonly scenarioDescription: string;
}
