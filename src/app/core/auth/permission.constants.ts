/**
 * Centralized permission code constants matching Requirements/04-PERMISSIONS.md.
 * Never scatter raw permission strings across components or templates.
 */
export const PERMISSIONS = {
  // Dashboard
  DASHBOARD_VIEW: 'Dashboard.View',

  // Trips
  TRIP_VIEW: 'Trip.View',
  TRIP_CREATE: 'Trip.Create',
  TRIP_UPDATE: 'Trip.Update',
  TRIP_DELETE: 'Trip.Delete',
  TRIP_OPEN: 'Trip.Open',
  TRIP_CLOSE: 'Trip.Close',

  // Trip Department
  TRIP_DEPARTMENT_VIEW: 'TripDepartment.View',
  TRIP_DEPARTMENT_CREATE: 'TripDepartment.Create',
  TRIP_DEPARTMENT_UPDATE: 'TripDepartment.Update',
  TRIP_DEPARTMENT_DELETE: 'TripDepartment.Delete',
  TRIP_DEPARTMENT_ASSIGN_COORDINATOR: 'TripDepartment.AssignCoordinator',

  // Member Assignment
  MEMBER_ASSIGNMENT_VIEW: 'MemberAssignment.View',
  MEMBER_ASSIGNMENT_CREATE: 'MemberAssignment.Create',
  MEMBER_ASSIGNMENT_UPDATE: 'MemberAssignment.Update',
  MEMBER_ASSIGNMENT_DELETE: 'MemberAssignment.Delete',
  MEMBER_ASSIGNMENT_VIEW_OWN_DEPARTMENT: 'MemberAssignment.ViewOwnDepartment',
  MEMBER_ASSIGNMENT_COMPLETE_DEPARTMENT: 'MemberAssignment.CompleteDepartment',

  // Companions
  COMPANION_VIEW: 'Companion.View',
  COMPANION_CREATE: 'Companion.Create',
  COMPANION_UPDATE: 'Companion.Update',
  COMPANION_DELETE: 'Companion.Delete',

  // Documents
  ASSIGNMENT_DOCUMENT_VIEW: 'AssignmentDocument.View',
  ASSIGNMENT_DOCUMENT_UPLOAD: 'AssignmentDocument.Upload',
  ASSIGNMENT_DOCUMENT_DELETE: 'AssignmentDocument.Delete',
  ASSIGNMENT_DOCUMENT_DOWNLOAD: 'AssignmentDocument.Download',

  // Trip Details
  TRIP_DETAILS_VIEW: 'TripDetails.View',

  // Reports
  TRIP_REPORT_VIEW: 'TripReport.View',
  TRIP_REPORT_GENERATE: 'TripReport.Generate',
  TRIP_REPORT_EXPORT: 'TripReport.Export',
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS: readonly PermissionCode[] = Object.values(PERMISSIONS);
