import { TripDepartmentSummary, TripSummary } from '../../../core/data/atms-domain.models';

export interface TripAllocationOverviewDto {
  readonly trip: TripSummary;
  readonly departments: readonly TripDepartmentSummary[];
}

export interface AssignCoordinatorDto {
  readonly tripDepartmentId: string;
  readonly coordinatorUserId: string;
}

export interface UpdateAllocationCapacityDto {
  readonly tripDepartmentId: string;
  readonly allocatedCapacity: number;
  readonly description?: string;
}
