import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { APP_POLICY_CONFIG } from '../../../core/config/api.config';
import { SystemUser, TripDepartment, TripSummary } from '../../../core/data/atms-domain.models';
import { calculateOccupiedCapacity } from '../../../core/data/capacity.utils';
import { MockAtmsStore } from '../../../core/data/mock-atms.store';
import {
  AssignCoordinatorDto,
  TripAllocationOverviewDto,
  UpdateAllocationCapacityDto,
} from '../models/department-allocation.models';

export interface DepartmentAllocationDataProvider {
  getSelectableTrips(): Observable<readonly TripSummary[]>;
  getTripAllocationOverview(tripId: string): Observable<TripAllocationOverviewDto>;
  searchEligibleCoordinators(query?: string): Observable<readonly SystemUser[]>;
  assignCoordinator(dto: AssignCoordinatorDto): Observable<TripDepartment>;
  updateAllocation(dto: UpdateAllocationCapacityDto): Observable<TripDepartment>;
  completeDepartment(tripDepartmentId: string): Observable<TripDepartment>;
  deleteTripDepartment(tripDepartmentId: string): Observable<void>;
}

export const DEPARTMENT_ALLOCATION_PROVIDER = new InjectionToken<DepartmentAllocationDataProvider>(
  'DEPARTMENT_ALLOCATION_PROVIDER',
  {
    providedIn: 'root',
    factory: () => inject(MockDepartmentAllocationProvider),
  },
);

@Injectable({ providedIn: 'root' })
export class MockDepartmentAllocationProvider implements DepartmentAllocationDataProvider {
  private readonly store = inject(MockAtmsStore);
  private readonly policy = inject(APP_POLICY_CONFIG);

  getSelectableTrips(): Observable<readonly TripSummary[]> {
    return of([...this.store.tripSummaries()].sort((a, b) => b.year - a.year)).pipe(delay(80));
  }

  getTripAllocationOverview(tripId: string): Observable<TripAllocationOverviewDto> {
    const trip = this.store.tripSummaries().find((t) => t.id === tripId);
    if (!trip) {
      return throwError(() => new Error('Selected trip was not found.'));
    }

    const departments = this.store
      .tripDepartmentSummaries()
      .filter((td) => td.tripId === tripId);

    return of({ trip, departments }).pipe(delay(150));
  }

  searchEligibleCoordinators(query?: string): Observable<readonly SystemUser[]> {
    const q = query?.trim().toLowerCase();
    let users = this.store.users().filter((u) => u.isActive && u.isEligibleCoordinator);
    if (q) {
      users = users.filter(
        (u) =>
          u.displayName.toLowerCase().includes(q) ||
          u.employeeId.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q),
      );
    }
    return of(users).pipe(delay(80));
  }

  assignCoordinator(dto: AssignCoordinatorDto): Observable<TripDepartment> {
    const tdSummary = this.store
      .tripDepartmentSummaries()
      .find((td) => td.id === dto.tripDepartmentId);
    if (!tdSummary) {
      return throwError(() => new Error('Trip department allocation not found.'));
    }
    if (tdSummary.tripStatus === 'Closed') {
      return throwError(() => new Error('Cannot change coordinator on a closed trip.'));
    }

    const user = this.store
      .users()
      .find((u) => u.id === dto.coordinatorUserId && u.isActive && u.isEligibleCoordinator);
    if (!user) {
      return throwError(() => new Error('Selected user is not an eligible coordinator.'));
    }

    let updated!: TripDepartment;
    this.store.tripDepartments.update((list) =>
      list.map((td) => {
        if (td.id !== dto.tripDepartmentId) {
          return td;
        }
        updated = { ...td, coordinatorUserId: user.id };
        return updated;
      }),
    );

    return of(updated).pipe(delay(150));
  }

  updateAllocation(dto: UpdateAllocationCapacityDto): Observable<TripDepartment> {
    const tdSummary = this.store
      .tripDepartmentSummaries()
      .find((td) => td.id === dto.tripDepartmentId);
    if (!tdSummary) {
      return throwError(() => new Error('Trip department allocation not found.'));
    }
    if (tdSummary.tripStatus === 'Closed') {
      return throwError(() => new Error('Cannot modify allocation on a closed trip.'));
    }

    const trip = this.store.tripSummaries().find((t) => t.id === tdSummary.tripId);
    if (!trip) {
      return throwError(() => new Error('Parent trip not found.'));
    }

    const occupied = calculateOccupiedCapacity(
      tdSummary.primaryMemberCount,
      tdSummary.companionCount,
      this.policy.capacityPolicy,
    );
    if (dto.allocatedCapacity < occupied) {
      return throwError(
        () =>
          new Error(
            `Allocated capacity cannot be lower than current occupied seats (${occupied}).`,
          ),
      );
    }

    const maxAllowed = trip.unallocatedCapacity + tdSummary.allocatedCapacity;
    if (dto.allocatedCapacity > maxAllowed) {
      return throwError(
        () =>
          new Error(
            `Requested capacity (${dto.allocatedCapacity}) exceeds maximum available trip allocation (${maxAllowed}).`,
          ),
      );
    }

    let updated!: TripDepartment;
    this.store.tripDepartments.update((list) =>
      list.map((td) => {
        if (td.id !== dto.tripDepartmentId) {
          return td;
        }
        updated = {
          ...td,
          allocatedCapacity: dto.allocatedCapacity,
          description: dto.description?.trim() || undefined,
        };
        return updated;
      }),
    );

    return of(updated).pipe(delay(150));
  }

  completeDepartment(tripDepartmentId: string): Observable<TripDepartment> {
    const tdSummary = this.store
      .tripDepartmentSummaries()
      .find((td) => td.id === tripDepartmentId);
    if (!tdSummary) {
      return throwError(() => new Error('Trip department not found.'));
    }
    if (tdSummary.tripStatus !== 'Open') {
      return throwError(() => new Error('Departments can only be completed while trip is Open.'));
    }
    if (!this.policy.allowCompleteWithUnusedCapacity && tdSummary.remainingCapacity > 0) {
      return throwError(
        () => new Error('Department cannot be completed while capacity remains unused.'),
      );
    }

    let updated!: TripDepartment;
    this.store.tripDepartments.update((list) =>
      list.map((td) => {
        if (td.id !== tripDepartmentId) {
          return td;
        }
        updated = { ...td, status: 'Completed' };
        return updated;
      }),
    );

    return of(updated).pipe(delay(150));
  }

  deleteTripDepartment(tripDepartmentId: string): Observable<void> {
    const tdSummary = this.store
      .tripDepartmentSummaries()
      .find((td) => td.id === tripDepartmentId);
    if (!tdSummary) {
      return throwError(() => new Error('Trip department not found.'));
    }
    if (tdSummary.tripStatus !== 'Draft' || tdSummary.primaryMemberCount > 0) {
      return throwError(
        () => new Error('Only Draft department allocations with no registrations can be removed.'),
      );
    }

    this.store.tripDepartments.update((list) => list.filter((td) => td.id !== tripDepartmentId));
    return of(void 0).pipe(delay(120));
  }
}
