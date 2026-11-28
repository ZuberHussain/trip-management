import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { MockAtmsStore } from '../../../core/data/mock-atms.store';
import {
  MemberAssignmentView,
  TripSummary,
  TripDepartmentSummary,
} from '../../../core/data/atms-domain.models';
import { PageResult } from '../../../shared/models/page-result.model';
import { AssignmentListQueryRequest } from '../models/assignment-list.models';

export interface AssignmentListDataProvider {
  getAssignments(query: AssignmentListQueryRequest): Observable<PageResult<MemberAssignmentView>>;
  getTripsForDropdown(): Observable<readonly TripSummary[]>;
  getDepartmentsForTrip(tripId: string): Observable<readonly TripDepartmentSummary[]>;
}

export const ASSIGNMENT_LIST_PROVIDER = new InjectionToken<AssignmentListDataProvider>(
  'ASSIGNMENT_LIST_PROVIDER',
  {
    providedIn: 'root',
    factory: () => inject(MockAssignmentListProvider),
  },
);

@Injectable({ providedIn: 'root' })
export class MockAssignmentListProvider implements AssignmentListDataProvider {
  private readonly store = inject(MockAtmsStore);

  getAssignments(query: AssignmentListQueryRequest): Observable<PageResult<MemberAssignmentView>> {
    let items = this.store.assignmentViews();

    if (query.tripId) {
      items = items.filter((a) => a.tripId === query.tripId);
    }

    if (query.departmentId) {
      items = items.filter((a) => a.departmentId === query.departmentId);
    }

    const search = query.search?.trim().toLowerCase();
    if (search) {
      items = items.filter(
        (a) =>
          a.memberName.toLowerCase().includes(search) ||
          (a.employeeId?.toLowerCase().includes(search) ?? false) ||
          a.coordinatorName.toLowerCase().includes(search),
      );
    }

    items = [...items].sort(
      (a: MemberAssignmentView, b: MemberAssignmentView) =>
        b.registrationDate.localeCompare(a.registrationDate),
    );

    const totalCount = items.length;
    const start = (query.page - 1) * query.pageSize;
    const paged = items.slice(start, start + query.pageSize);

    return of({
      items: paged,
      totalCount,
      page: query.page,
      pageSize: query.pageSize,
    }).pipe(delay(150));
  }

  getTripsForDropdown(): Observable<readonly TripSummary[]> {
    return of(this.store.tripSummaries()).pipe(delay(80));
  }

  getDepartmentsForTrip(tripId: string): Observable<readonly TripDepartmentSummary[]> {
    return of(
      this.store.tripDepartmentSummaries().filter((td) => td.tripId === tripId),
    ).pipe(delay(80));
  }
}
