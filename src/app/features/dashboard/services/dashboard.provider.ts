import { InjectionToken, inject } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { MockAtmsStore } from '../../../core/data/mock-atms.store';
import { DashboardStatisticsDto } from '../models/dashboard.models';

export interface DashboardDataProvider {
  getStatistics(): Observable<DashboardStatisticsDto>;
}

export const DASHBOARD_DATA_PROVIDER = new InjectionToken<DashboardDataProvider>(
  'DASHBOARD_DATA_PROVIDER',
  {
    providedIn: 'root',
    factory: () => inject(MockDashboardProvider),
  },
);

import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class MockDashboardProvider implements DashboardDataProvider {
  private readonly store = inject(MockAtmsStore);

  getStatistics(): Observable<DashboardStatisticsDto> {
    const trips = this.store.tripSummaries();
    const tripDepts = this.store.tripDepartmentSummaries();

    const totalCapacity = trips.reduce((acc, t) => acc + t.totalCapacity, 0);
    const allocatedCapacity = trips.reduce((acc, t) => acc + t.allocatedCapacity, 0);
    const unallocatedCapacity = trips.reduce((acc, t) => acc + t.unallocatedCapacity, 0);
    const primaryMembers = trips.reduce((acc, t) => acc + t.primaryMemberCount, 0);
    const companions = trips.reduce((acc, t) => acc + t.companionCount, 0);
    const totalTravelers = primaryMembers + companions;
    const remainingCapacity = trips.reduce((acc, t) => acc + t.remainingCapacity, 0);

    const dto: DashboardStatisticsDto = {
      totalTrips: trips.length,
      draftTrips: trips.filter((t) => t.status === 'Draft').length,
      openTrips: trips.filter((t) => t.status === 'Open').length,
      closedTrips: trips.filter((t) => t.status === 'Closed').length,
      totalCapacity,
      allocatedCapacity,
      unallocatedCapacity,
      primaryMembers,
      companions,
      totalTravelers,
      remainingCapacity,
      capacityByTrip: [...trips]
        .sort((a, b) => a.year - b.year)
        .map((t) => ({
          tripName: `${t.year}`,
          year: t.year,
          totalCapacity: t.totalCapacity,
          allocatedCapacity: t.allocatedCapacity,
          primaryMembers: t.primaryMemberCount,
          companions: t.companionCount,
        })),
      departmentCompletion: {
        pendingCount: tripDepts.filter((d) => d.status === 'Pending').length,
        inProgressCount: tripDepts.filter((d) => d.status === 'InProgress').length,
        completedCount: tripDepts.filter((d) => d.status === 'Completed').length,
        totalCount: tripDepts.length,
      },
    };

    return of(dto).pipe(delay(150));
  }
}
