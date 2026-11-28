import { TripStatus, TripDepartmentStatus } from '../../../core/data/atms-domain.models';

export interface TripDetailsQuery {
  readonly tripId: string | null;
}

export interface TripDepartmentRow {
  readonly id: string;
  readonly departmentName: string;
  readonly departmentCode: string;
  readonly allocatedCapacity: number;
  readonly primaryMemberCount: number;
  readonly companionCount: number;
  readonly totalTravelers: number;
  readonly remainingCapacity: number;
  readonly coordinatorName: string | null;
  readonly status: TripDepartmentStatus;
}

export interface TripDetailsSummary {
  readonly tripName: string;
  readonly tripYear: number;
  readonly status: TripStatus;
  readonly totalCapacity: number;
  readonly allocatedCapacity: number;
  readonly unallocatedCapacity: number;
  readonly primaryMemberCount: number;
  readonly companionCount: number;
  readonly totalTravelers: number;
  readonly remainingCapacity: number;
  readonly departmentCount: number;
  readonly completedDepartmentCount: number;
  readonly completionPercent: number;
}

export const EMPTY_TRIP_DETAILS_QUERY: TripDetailsQuery = { tripId: null };
