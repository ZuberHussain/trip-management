import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { SystemUser, TripDepartment, TripSummary } from '../../../core/data/atms-domain.models';
import {
  AssignCoordinatorDto,
  TripAllocationOverviewDto,
  UpdateAllocationCapacityDto,
} from '../models/department-allocation.models';
import { DEPARTMENT_ALLOCATION_PROVIDER } from './department-allocation.provider';

@Injectable({ providedIn: 'root' })
export class DepartmentAllocationService {
  private readonly provider = inject(DEPARTMENT_ALLOCATION_PROVIDER);

  getSelectableTrips(): Observable<readonly TripSummary[]> {
    return this.provider.getSelectableTrips();
  }

  getTripAllocationOverview(tripId: string): Observable<TripAllocationOverviewDto> {
    return this.provider.getTripAllocationOverview(tripId);
  }

  searchEligibleCoordinators(query?: string): Observable<readonly SystemUser[]> {
    return this.provider.searchEligibleCoordinators(query);
  }

  assignCoordinator(dto: AssignCoordinatorDto): Observable<TripDepartment> {
    return this.provider.assignCoordinator(dto);
  }

  updateAllocation(dto: UpdateAllocationCapacityDto): Observable<TripDepartment> {
    return this.provider.updateAllocation(dto);
  }

  completeDepartment(tripDepartmentId: string): Observable<TripDepartment> {
    return this.provider.completeDepartment(tripDepartmentId);
  }

  deleteTripDepartment(tripDepartmentId: string): Observable<void> {
    return this.provider.deleteTripDepartment(tripDepartmentId);
  }
}
