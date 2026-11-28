import { Routes } from '@angular/router';
import { AppLayoutComponent } from './core/layout/app-layout/app-layout.component';
import { AccessDeniedComponent } from './core/pages/access-denied/access-denied.component';
import { LoginComponent } from './core/pages/login/login.component';
import { authGuard } from './core/guards/auth.guard';
import { permissionGuard } from './core/guards/permission.guard';
import { PERMISSIONS } from './core/auth/permission.constants';
import { DashboardPageComponent } from './features/dashboard/pages/dashboard-page.component';
import { TripsPageComponent } from './features/trips/pages/trips-page.component';
import { DepartmentAllocationPageComponent } from './features/department-allocation/pages/department-allocation-page.component';
import { MemberAssignmentPageComponent } from './features/member-assignment/pages/member-assignment-page.component';

import { AssignmentListPageComponent } from './features/assignment-list/pages/assignment-list-page.component';
import { TripDetailsPageComponent } from './features/trip-details/pages/trip-details-page.component';
import { ReportsPageComponent } from './features/reports/pages/reports-page.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'access-denied', component: AccessDeniedComponent },
  {
    path: '',
    component: AppLayoutComponent,
    canMatch: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        component: DashboardPageComponent,
        canActivate: [permissionGuard],
        data: { permissions: [PERMISSIONS.DASHBOARD_VIEW] },
      },
      {
        path: 'trips',
        component: TripsPageComponent,
        canActivate: [permissionGuard],
        data: { permissions: [PERMISSIONS.TRIP_VIEW] },
      },
      {
        path: 'department-allocation',
        component: DepartmentAllocationPageComponent,
        canActivate: [permissionGuard],
        data: { permissions: [PERMISSIONS.TRIP_DEPARTMENT_VIEW] },
      },
      {
        path: 'member-assignment',
        component: MemberAssignmentPageComponent,
        canActivate: [permissionGuard],
        data: { permissions: [PERMISSIONS.MEMBER_ASSIGNMENT_CREATE] },
      },
      {
        path: 'assignment-list',
        component: AssignmentListPageComponent,
        canActivate: [permissionGuard],
        data: { permissions: [PERMISSIONS.MEMBER_ASSIGNMENT_VIEW] },
      },
      {
        path: 'trip-details',
        component: TripDetailsPageComponent,
        canActivate: [permissionGuard],
        data: { permissions: [PERMISSIONS.TRIP_DETAILS_VIEW] },
      },
      {
        path: 'reports',
        component: ReportsPageComponent,
        canActivate: [permissionGuard],
        data: { permissions: [PERMISSIONS.TRIP_REPORT_VIEW] },
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
