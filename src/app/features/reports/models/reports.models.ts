import { PermissionCode } from '../../../core/auth/permission.constants';

export type ReportType =
  | 'trip-summary'
  | 'department'
  | 'primary-members'
  | 'companions'
  | 'full-trip';

export interface ReportDefinition {
  readonly id: ReportType;
  readonly title: string;
  readonly description: string;
  readonly icon: string;
  /** Permission required to view/select this report type */
  readonly viewPermission: PermissionCode;
  /** Permission required to generate/preview this report */
  readonly generatePermission: PermissionCode;
  /** Permission required to export (PDF/Excel) this report */
  readonly exportPermission: PermissionCode;
}

export interface ReportSelection {
  readonly tripId: string | null;
  readonly reportType: ReportType | null;
}

export interface ReportPreview {
  readonly reportType: ReportType;
  readonly tripId: string;
  readonly generatedAt: string;
  readonly recordCount: number;
  readonly placeholder: boolean;
}

export const REPORT_DEFINITIONS: readonly ReportDefinition[] = [
  {
    id: 'trip-summary',
    title: 'Trip Summary Report',
    description: 'Overview of a Trip Year: capacity, allocation, registrations, and completion.',
    icon: 'bi-journal-text',
    viewPermission: 'TripReport.View',
    generatePermission: 'TripReport.Generate',
    exportPermission: 'TripReport.Export',
  },
  {
    id: 'department',
    title: 'Department Report',
    description: 'Per-department capacity, coordinator, registered members, and companions.',
    icon: 'bi-diagram-3',
    viewPermission: 'TripReport.View',
    generatePermission: 'TripReport.Generate',
    exportPermission: 'TripReport.Export',
  },
  {
    id: 'primary-members',
    title: 'Primary Members Report',
    description: 'List of registered primary members with employee identifiers and departments.',
    icon: 'bi-person',
    viewPermission: 'TripReport.View',
    generatePermission: 'TripReport.Generate',
    exportPermission: 'TripReport.Export',
  },
  {
    id: 'companions',
    title: 'Companions Report',
    description: 'Registered companions with relationship and contact details.',
    icon: 'bi-people',
    viewPermission: 'TripReport.View',
    generatePermission: 'TripReport.Generate',
    exportPermission: 'TripReport.Export',
  },
  {
    id: 'full-trip',
    title: 'Full Trip Report',
    description: 'Complete trip breakdown including departments, members, companions, and documents.',
    icon: 'bi-file-earmark-bar-graph',
    viewPermission: 'TripReport.View',
    generatePermission: 'TripReport.Generate',
    exportPermission: 'TripReport.Export',
  },
];

export const EMPTY_REPORT_SELECTION: ReportSelection = { tripId: null, reportType: null };
