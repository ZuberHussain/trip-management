import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { APP_POLICY_CONFIG } from '../../../core/config/api.config';
import {
  Department,
  SystemUser,
  Trip,
  TripDepartment,
  TripSummary,
} from '../../../core/data/atms-domain.models';
import { MockAtmsStore } from '../../../core/data/mock-atms.store';
import { PageResult } from '../../../shared/models/page-result.model';
import {
  CreateTripDepartmentDto,
  CreateTripDto,
  TripQueryRequest,
  UpdateTripDto,
} from '../models/trips.models';

export interface TripDataProvider {
  getTrips(query: TripQueryRequest): Observable<PageResult<TripSummary>>;
  createTrip(dto: CreateTripDto): Observable<Trip>;
  updateTrip(id: string, dto: UpdateTripDto): Observable<Trip>;
  openTrip(id: string): Observable<Trip>;
  closeTrip(id: string): Observable<Trip>;
  deleteTrip(id: string): Observable<void>;
  getAvailableDepartmentsForTrip(tripId: string): Observable<readonly Department[]>;
  getEligibleCoordinators(): Observable<readonly SystemUser[]>;
  addDepartmentToTrip(dto: CreateTripDepartmentDto): Observable<TripDepartment>;
}

export const TRIP_DATA_PROVIDER = new InjectionToken<TripDataProvider>('TRIP_DATA_PROVIDER', {
  providedIn: 'root',
  factory: () => inject(MockTripProvider),
});

@Injectable({ providedIn: 'root' })
export class MockTripProvider implements TripDataProvider {
  private readonly store = inject(MockAtmsStore);
  private readonly policy = inject(APP_POLICY_CONFIG);

  getTrips(query: TripQueryRequest): Observable<PageResult<TripSummary>> {
    let items = [...this.store.tripSummaries()];

    const search = query.search?.trim().toLowerCase();
    if (search) {
      items = items.filter(
        (t) =>
          t.name.toLowerCase().includes(search) ||
          String(t.year).includes(search) ||
          (t.description?.toLowerCase().includes(search) ?? false),
      );
    }

    if (query.year) {
      items = items.filter((t) => t.year === query.year);
    }

    if (query.status) {
      items = items.filter((t) => t.status === query.status);
    }

    const sortBy = query.sortBy ?? 'year';
    const dir = query.sortDirection === 'asc' ? 1 : -1;
    items.sort((a, b) => {
      const av = (a as unknown as Record<string, unknown>)[sortBy];
      const bv = (b as unknown as Record<string, unknown>)[sortBy];
      if (typeof av === 'number' && typeof bv === 'number') {
        return (av - bv) * dir;
      }
      return String(av ?? '').localeCompare(String(bv ?? '')) * dir;
    });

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

  createTrip(dto: CreateTripDto): Observable<Trip> {
    if (dto.totalCapacity <= 0) {
      return throwError(() => new Error('Total capacity must be greater than zero.'));
    }

    const duplicateYear = this.store.trips().some((t) => t.year === dto.year);
    if (duplicateYear) {
      return throwError(() => new Error(`A trip for year ${dto.year} already exists.`));
    }

    const created: Trip = {
      id: this.store.nextId('trip'),
      name: dto.name.trim(),
      year: dto.year,
      totalCapacity: dto.totalCapacity,
      status: 'Draft',
      description: dto.description?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    this.store.trips.update((list) => [created, ...list]);
    return of(created).pipe(delay(150));
  }

  updateTrip(id: string, dto: UpdateTripDto): Observable<Trip> {
    const summary = this.store.tripSummaries().find((t) => t.id === id);
    if (!summary) {
      return throwError(() => new Error('Trip not found.'));
    }
    if (summary.status === 'Closed') {
      return throwError(() => new Error('Closed trips cannot be modified.'));
    }
    if (dto.totalCapacity < summary.allocatedCapacity) {
      return throwError(
        () =>
          new Error(
            `Total capacity cannot be less than currently allocated capacity (${summary.allocatedCapacity}).`,
          ),
      );
    }

    const duplicateYear = this.store.trips().some((t) => t.id !== id && t.year === dto.year);
    if (duplicateYear) {
      return throwError(() => new Error(`Another trip for year ${dto.year} already exists.`));
    }

    let updatedTrip!: Trip;
    this.store.trips.update((list) =>
      list.map((t) => {
        if (t.id !== id) {
          return t;
        }
        updatedTrip = {
          ...t,
          name: dto.name.trim(),
          year: dto.year,
          totalCapacity: dto.totalCapacity,
          description: dto.description?.trim() || undefined,
        };
        return updatedTrip;
      }),
    );

    return of(updatedTrip).pipe(delay(150));
  }

  openTrip(id: string): Observable<Trip> {
    const summary = this.store.tripSummaries().find((t) => t.id === id);
    if (!summary) {
      return throwError(() => new Error('Trip not found.'));
    }
    if (summary.status !== 'Draft') {
      return throwError(() => new Error('Only Draft trips can be opened.'));
    }
    if (summary.departmentCount === 0) {
      return throwError(
        () => new Error('Allocate at least one department before opening this trip.'),
      );
    }
    if (summary.allocatedCapacity > summary.totalCapacity) {
      return throwError(
        () => new Error('Department allocations exceed trip total capacity.'),
      );
    }

    let opened!: Trip;
    this.store.trips.update((list) =>
      list.map((t) => {
        if (t.id !== id) {
          return t;
        }
        opened = { ...t, status: 'Open' };
        return opened;
      }),
    );

    return of(opened).pipe(delay(150));
  }

  closeTrip(id: string): Observable<Trip> {
    const summary = this.store.tripSummaries().find((t) => t.id === id);
    if (!summary) {
      return throwError(() => new Error('Trip not found.'));
    }
    if (summary.status !== 'Open') {
      return throwError(() => new Error('Only Open trips can be closed.'));
    }

    if (
      this.policy.requireAllDepartmentsCompletedToClose &&
      summary.completedDepartmentCount < summary.departmentCount
    ) {
      return throwError(
        () => new Error('All trip departments must be marked Completed before closing.'),
      );
    }

    let closed!: Trip;
    this.store.trips.update((list) =>
      list.map((t) => {
        if (t.id !== id) {
          return t;
        }
        closed = { ...t, status: 'Closed' };
        return closed;
      }),
    );

    return of(closed).pipe(delay(150));
  }

  deleteTrip(id: string): Observable<void> {
    const summary = this.store.tripSummaries().find((t) => t.id === id);
    if (!summary) {
      return throwError(() => new Error('Trip not found.'));
    }
    if (summary.status !== 'Draft' || summary.departmentCount > 0) {
      return throwError(
        () => new Error('Only Draft trips without allocated departments can be deleted.'),
      );
    }

    this.store.trips.update((list) => list.filter((t) => t.id !== id));
    return of(void 0).pipe(delay(120));
  }

  getAvailableDepartmentsForTrip(tripId: string): Observable<readonly Department[]> {
    const usedIds = new Set(
      this.store
        .tripDepartments()
        .filter((td) => td.tripId === tripId)
        .map((td) => td.departmentId),
    );
    return of(this.store.departments().filter((d) => d.isActive && !usedIds.has(d.id)));
  }

  getEligibleCoordinators(): Observable<readonly SystemUser[]> {
    return of(this.store.users().filter((u) => u.isActive && u.isEligibleCoordinator));
  }

  addDepartmentToTrip(dto: CreateTripDepartmentDto): Observable<TripDepartment> {
    const trip = this.store.tripSummaries().find((t) => t.id === dto.tripId);
    if (!trip) {
      return throwError(() => new Error('Trip not found.'));
    }
    if (trip.status === 'Closed') {
      return throwError(() => new Error('Cannot add departments to a closed trip.'));
    }
    if (dto.allocatedCapacity <= 0) {
      return throwError(() => new Error('Allocated capacity must be positive.'));
    }
    if (dto.allocatedCapacity > trip.unallocatedCapacity) {
      return throwError(
        () =>
          new Error(
            `Requested capacity (${dto.allocatedCapacity}) exceeds unallocated trip capacity (${trip.unallocatedCapacity}).`,
          ),
      );
    }

    const exists = this.store
      .tripDepartments()
      .some((td) => td.tripId === dto.tripId && td.departmentId === dto.departmentId);
    if (exists) {
      return throwError(
        () => new Error('This department is already allocated to the selected trip.'),
      );
    }

    const created: TripDepartment = {
      id: this.store.nextId('td'),
      tripId: dto.tripId,
      departmentId: dto.departmentId,
      allocatedCapacity: dto.allocatedCapacity,
      coordinatorUserId: dto.coordinatorUserId ?? null,
      status: 'Pending',
      description: dto.description?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    this.store.tripDepartments.update((list) => [...list, created]);
    return of(created).pipe(delay(150));
  }
}
