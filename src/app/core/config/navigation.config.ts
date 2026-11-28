import { PERMISSIONS, PermissionCode } from '../auth/permission.constants';

export interface NavigationItem {
  readonly id: string;
  readonly label: string;
  readonly icon: string;
  readonly route: string;
  readonly requiredPermissions: readonly PermissionCode[];
}

export const NAVIGATION_ITEMS: readonly NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'bi-speedometer2',
    route: '/dashboard',
    requiredPermissions: [PERMISSIONS.DASHBOARD_VIEW],
  },
  {
    id: 'trips',
    label: 'Trips',
    icon: 'bi-calendar2-event',
    route: '/trips',
    requiredPermissions: [PERMISSIONS.TRIP_VIEW],
  },
  {
    id: 'department-allocation',
    label: 'Department Allocation',
    icon: 'bi-diagram-3',
    route: '/department-allocation',
    requiredPermissions: [PERMISSIONS.TRIP_DEPARTMENT_VIEW],
  },
  {
    id: 'member-assignment',
    label: 'Member Assignment',
    icon: 'bi-person-plus',
    route: '/member-assignment',
    requiredPermissions: [PERMISSIONS.MEMBER_ASSIGNMENT_CREATE],
  },
  {
    id: 'assignment-list',
    label: 'Assignment List',
    icon: 'bi-people',
    route: '/assignment-list',
    requiredPermissions: [PERMISSIONS.MEMBER_ASSIGNMENT_VIEW],
  },
  {
    id: 'trip-details',
    label: 'Trip Details',
    icon: 'bi-journal-text',
    route: '/trip-details',
    requiredPermissions: [PERMISSIONS.TRIP_DETAILS_VIEW],
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: 'bi-file-earmark-bar-graph',
    route: '/reports',
    requiredPermissions: [PERMISSIONS.TRIP_REPORT_VIEW],
  },
];
