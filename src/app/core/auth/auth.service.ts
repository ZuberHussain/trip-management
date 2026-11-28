import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthUser, MockAuthProfile } from './auth.models';
import { ALL_PERMISSIONS, PERMISSIONS } from './permission.constants';
import { PermissionService } from './permission.service';
import { TokenService } from './token.service';

const STORAGE_KEY = 'atms_mock_user_id';

const MOCK_PROFILES: readonly MockAuthProfile[] = [
  {
    user: {
      id: 'usr-admin-01',
      username: 'admin.ops',
      displayName: 'Claire Bennett',
      employeeId: 'EMP-1001',
      email: 'claire.bennett@enterprise.example',
      roleLabel: 'Administrator',
      roles: ['Administrator'],
      permissions: ALL_PERMISSIONS,
    },
    scenarioDescription: 'Full access: manage trips, allocations, coordinators, assignments, closure, and reports.',
  },
  {
    user: {
      id: 'usr-coord-01',
      username: 'coord.eng',
      displayName: 'Daniel Carter',
      employeeId: 'EMP-2041',
      email: 'daniel.carter@enterprise.example',
      roleLabel: 'Coordinator (Engineering & IT)',
      roles: ['Coordinator'],
      permissions: [
        PERMISSIONS.DASHBOARD_VIEW,
        PERMISSIONS.TRIP_VIEW,
        PERMISSIONS.TRIP_DEPARTMENT_VIEW,
        PERMISSIONS.MEMBER_ASSIGNMENT_VIEW,
        PERMISSIONS.MEMBER_ASSIGNMENT_VIEW_OWN_DEPARTMENT,
        PERMISSIONS.MEMBER_ASSIGNMENT_CREATE,
        PERMISSIONS.MEMBER_ASSIGNMENT_UPDATE,
        PERMISSIONS.MEMBER_ASSIGNMENT_DELETE,
        PERMISSIONS.MEMBER_ASSIGNMENT_COMPLETE_DEPARTMENT,
        PERMISSIONS.COMPANION_VIEW,
        PERMISSIONS.COMPANION_CREATE,
        PERMISSIONS.COMPANION_UPDATE,
        PERMISSIONS.COMPANION_DELETE,
        PERMISSIONS.ASSIGNMENT_DOCUMENT_VIEW,
        PERMISSIONS.ASSIGNMENT_DOCUMENT_UPLOAD,
        PERMISSIONS.ASSIGNMENT_DOCUMENT_DOWNLOAD,
        PERMISSIONS.TRIP_DETAILS_VIEW,
      ],
    },
    scenarioDescription: 'Coordinator scope: register & manage members/companions for Engineering & IT departments.',
  },
  {
    user: {
      id: 'usr-coord-02',
      username: 'coord.hr',
      displayName: 'Hannah Reed',
      employeeId: 'EMP-2088',
      email: 'hannah.reed@enterprise.example',
      roleLabel: 'Coordinator (HR & Finance)',
      roles: ['Coordinator'],
      permissions: [
        PERMISSIONS.DASHBOARD_VIEW,
        PERMISSIONS.TRIP_VIEW,
        PERMISSIONS.TRIP_DEPARTMENT_VIEW,
        PERMISSIONS.MEMBER_ASSIGNMENT_VIEW,
        PERMISSIONS.MEMBER_ASSIGNMENT_VIEW_OWN_DEPARTMENT,
        PERMISSIONS.MEMBER_ASSIGNMENT_CREATE,
        PERMISSIONS.MEMBER_ASSIGNMENT_UPDATE,
        PERMISSIONS.COMPANION_VIEW,
        PERMISSIONS.COMPANION_CREATE,
        PERMISSIONS.COMPANION_UPDATE,
        PERMISSIONS.ASSIGNMENT_DOCUMENT_VIEW,
        PERMISSIONS.ASSIGNMENT_DOCUMENT_UPLOAD,
        PERMISSIONS.ASSIGNMENT_DOCUMENT_DOWNLOAD,
        PERMISSIONS.TRIP_DETAILS_VIEW,
      ],
    },
    scenarioDescription: 'Coordinator scope: register members for HR & Finance departments without delete/withdraw.',
  },
  {
    user: {
      id: 'usr-viewer-01',
      username: 'viewer.audit',
      displayName: 'Morgan Lee',
      employeeId: 'EMP-3012',
      email: 'morgan.lee@enterprise.example',
      roleLabel: 'Viewer (Read-Only)',
      roles: ['Viewer'],
      permissions: [
        PERMISSIONS.DASHBOARD_VIEW,
        PERMISSIONS.TRIP_VIEW,
        PERMISSIONS.TRIP_DEPARTMENT_VIEW,
        PERMISSIONS.MEMBER_ASSIGNMENT_VIEW,
        PERMISSIONS.COMPANION_VIEW,
        PERMISSIONS.ASSIGNMENT_DOCUMENT_VIEW,
        PERMISSIONS.TRIP_DETAILS_VIEW,
        PERMISSIONS.TRIP_REPORT_VIEW,
      ],
    },
    scenarioDescription: 'Read-only access: view statistics, trips, allocations, assignments, and reports without mutations.',
  },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly permissionService = inject(PermissionService);
  private readonly tokenService = inject(TokenService);
  private readonly router = inject(Router);

  private readonly currentUserSignal = signal<AuthUser | null>(null);

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUserSignal() !== null);
  readonly mockProfiles: readonly MockAuthProfile[] = MOCK_PROFILES;

  constructor() {
    this.restoreSession();
  }

  loginAsMockUser(userId: string): boolean {
    const profile = MOCK_PROFILES.find((p) => p.user.id === userId);
    if (!profile) {
      return false;
    }

    this.currentUserSignal.set(profile.user);
    this.tokenService.setToken(`mock-jwt-${profile.user.id}`);
    this.permissionService.setPermissions(profile.user.permissions);

    try {
      sessionStorage.setItem(STORAGE_KEY, profile.user.id);
    } catch {
      // Ignore storage failures in restricted browser environments
    }

    return true;
  }

  logout(): void {
    this.currentUserSignal.set(null);
    this.tokenService.clear();
    this.permissionService.clearPermissions();

    try {
      sessionStorage.setItem(STORAGE_KEY, '__logged_out__');
    } catch {
      // Ignore storage errors
    }

    void this.router.navigate(['/login']);
  }

  private restoreSession(): void {
    let savedUserId: string | null = null;
    try {
      savedUserId = sessionStorage.getItem(STORAGE_KEY);
    } catch {
      savedUserId = null;
    }

    const defaultId = savedUserId ?? MOCK_PROFILES[0].user.id;
    if (savedUserId === '__logged_out__') {
      return;
    }
    this.loginAsMockUser(defaultId);
  }
}
