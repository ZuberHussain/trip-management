import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { MockAtmsStore } from '../../../core/data/mock-atms.store';
import {
  MemberAssignmentView,
  TripSummary,
  TripDepartmentSummary,
} from '../../../core/data/atms-domain.models';
import {
  ReportDefinition,
  ReportPreview,
  ReportSelection,
  REPORT_DEFINITIONS,
} from '../models/reports.models';

export interface ReportsDataProvider {
  getTripsForDropdown(): Observable<readonly TripSummary[]>;
  getReportDefinitions(): readonly ReportDefinition[];
  generatePreview(selection: ReportSelection): Observable<ReportPreview>;
}

export const REPORTS_PROVIDER = new InjectionToken<ReportsDataProvider>('REPORTS_PROVIDER', {
  providedIn: 'root',
  factory: () => inject(MockReportsProvider),
});

@Injectable({ providedIn: 'root' })
export class MockReportsProvider implements ReportsDataProvider {
  private readonly store = inject(MockAtmsStore);

  getTripsForDropdown(): Observable<readonly TripSummary[]> {
    return of(this.store.tripSummaries()).pipe(delay(80));
  }

  getReportDefinitions(): readonly ReportDefinition[] {
    return REPORT_DEFINITIONS;
  }

  generatePreview(selection: ReportSelection): Observable<ReportPreview> {
    if (!selection.tripId || !selection.reportType) {
      throw new Error('Trip Year and report type are required.');
    }

    const trip = this.store.trips().find((t) => t.id === selection.tripId);
    if (!trip) {
      throw new Error('Selected Trip Year was not found.');
    }

    let recordCount = 0;
    switch (selection.reportType) {
      case 'trip-summary':
        recordCount = 1;
        break;
      case 'department':
        recordCount = this.store
          .tripDepartmentSummaries()
          .filter((td) => td.tripId === selection.tripId).length;
        break;
      case 'primary-members':
        recordCount = this.store.assignmentViews().filter(
          (a) => a.tripId === selection.tripId,
        ).length;
        break;
      case 'companions':
        recordCount = this.store.assignmentViews().filter(
          (a) => a.tripId === selection.tripId,
        ).reduce((acc, a) => acc + a.companionCount, 0);
        break;
      case 'full-trip': {
        const assignments = this.store.assignmentViews().filter(
          (a) => a.tripId === selection.tripId,
        );
        recordCount =
          assignments.length +
          assignments.reduce((acc, a) => acc + a.companionCount, 0);
        break;
      }
    }

    return of({
      reportType: selection.reportType,
      tripId: selection.tripId,
      generatedAt: new Date().toISOString(),
      recordCount,
      placeholder: true,
    }).pipe(delay(300));
  }
}
