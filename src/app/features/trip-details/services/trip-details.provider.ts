import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { APP_POLICY_CONFIG } from '../../../core/config/api.config';
import { MockAtmsStore } from '../../../core/data/mock-atms.store';
import {
  Trip,
  TripSummary,
  TripDepartmentSummary,
} from '../../../core/data/atms-domain.models';
import { calculateOccupiedCapacity, calculateRemainingCapacity } from '../../../core/data/capacity.utils';
import { TripDetailsSummary, TripDepartmentRow } from '../models/trip-details.models';

export interface TripDetailsDataProvider {
  getTripsForDropdown(): Observable<readonly TripSummary[]>;
  getTripDetails(tripId: string): Observable<{
    trip: Trip;
    summary: TripDetailsSummary;
    departments: readonly TripDepartmentRow[];
  }>;
}

export const TRIP_DETAILS_PROVIDER = new InjectionToken<TripDetailsDataProvider>(
  'TRIP_DETAILS_PROVIDER',
  {
    providedIn: 'root',
    factory: () => inject(MockTripDetailsProvider),
  },
);

@Injectable({ providedIn: 'root' })
export class MockTripDetailsProvider implements TripDetailsDataProvider {
  private readonly store = inject(MockAtmsStore);
  private readonly policy = inject(APP_POLICY_CONFIG);

  getTripsForDropdown(): Observable<readonly TripSummary[]> {
    return of(this.store.tripSummaries()).pipe(delay(80));
  }

  getTripDetails(tripId: string): Observable<{
    trip: Trip;
    summary: TripDetailsSummary;
    departments: readonly TripDepartmentRow[];
  }> {
    const trip = this.store.trips().find((t) => t.id === tripId);
    if (!trip) {
      throw new Error('Trip not found.');
    }

    const tdSummaries = this.store.tripDepartmentSummaries().filter((td) => td.tripId === tripId);

    const departments: readonly TripDepartmentRow[] = tdSummaries.map((td) => ({
      id: td.id,
      departmentName: td.departmentName,
      departmentCode: td.departmentCode,
      allocatedCapacity: td.allocatedCapacity,
      primaryMemberCount: td.primaryMemberCount,
      companionCount: td.companionCount,
      totalTravelers: td.totalTravelers,
      remainingCapacity: td.remainingCapacity,
      coordinatorName: td.coordinatorName,
      status: td.status,
    }));

    const completedDepartmentCount = tdSummaries.filter((td) => td.status === 'Completed').length;

    const allocatedCapacity = tdSummaries.reduce((acc, td) => acc + td.allocatedCapacity, 0);
    const primaryMemberCount = tdSummaries.reduce((acc, td) => acc + td.primaryMemberCount, 0);
    const companionCount = tdSummaries.reduce((acc, td) => acc + td.companionCount, 0);
    const totalTravelers = primaryMemberCount + companionCount;
    const occupied = calculateOccupiedCapacity(primaryMemberCount, companionCount, this.policy.capacityPolicy);
    const remainingCapacity = calculateRemainingCapacity(
      allocatedCapacity,
      primaryMemberCount,
      companionCount,
      this.policy.capacityPolicy,
    );

    const summary: TripDetailsSummary = {
      tripName: trip.name,
      tripYear: trip.year,
      status: trip.status,
      totalCapacity: trip.totalCapacity,
      allocatedCapacity,
      unallocatedCapacity: Math.max(0, trip.totalCapacity - allocatedCapacity),
      primaryMemberCount,
      companionCount,
      totalTravelers,
      remainingCapacity,
      departmentCount: tdSummaries.length,
      completedDepartmentCount,
      completionPercent: trip.totalCapacity > 0 ? Math.round((totalTravelers / trip.totalCapacity) * 100) : 0,
    };

    return of({ trip, summary, departments }).pipe(delay(150));
  }
}
