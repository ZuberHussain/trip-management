export interface TripCapacityChartPoint {
  readonly tripName: string;
  readonly year: number;
  readonly totalCapacity: number;
  readonly allocatedCapacity: number;
  readonly primaryMembers: number;
  readonly companions: number;
}

export interface DepartmentCompletionSummary {
  readonly pendingCount: number;
  readonly inProgressCount: number;
  readonly completedCount: number;
  readonly totalCount: number;
}

export interface DashboardStatisticsDto {
  readonly totalTrips: number;
  readonly draftTrips: number;
  readonly openTrips: number;
  readonly closedTrips: number;
  readonly totalCapacity: number;
  readonly allocatedCapacity: number;
  readonly unallocatedCapacity: number;
  readonly primaryMembers: number;
  readonly companions: number;
  readonly totalTravelers: number;
  readonly remainingCapacity: number;
  readonly capacityByTrip: readonly TripCapacityChartPoint[];
  readonly departmentCompletion: DepartmentCompletionSummary;
}
