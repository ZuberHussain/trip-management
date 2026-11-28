import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { MemberAssignmentView } from '../../../core/data/atms-domain.models';
import { PageResult } from '../../../shared/models/page-result.model';
import { TripDepartmentSummary } from '../../../core/data/atms-domain.models';
import { TripSummary } from '../../../core/data/atms-domain.models';
import { ASSIGNMENT_LIST_PROVIDER } from './assignment-list.provider';
import { AssignmentListQueryRequest } from '../models/assignment-list.models';

@Injectable({ providedIn: 'root' })
export class AssignmentListService {
  private readonly provider = inject(ASSIGNMENT_LIST_PROVIDER);

  getAssignments(query: AssignmentListQueryRequest): Observable<PageResult<MemberAssignmentView>> {
    return this.provider.getAssignments(query);
  }

  getTripsForDropdown(): Observable<readonly TripSummary[]> {
    return this.provider.getTripsForDropdown();
  }

  getDepartmentsForTrip(tripId: string): Observable<readonly TripDepartmentSummary[]> {
    return this.provider.getDepartmentsForTrip(tripId);
  }
}
