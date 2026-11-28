import { TripStatus } from '../../../core/data/atms-domain.models';
import { PageRequest } from '../../../shared/models/page-request.model';

export interface TripQueryRequest extends PageRequest {
  readonly year?: number | null;
  readonly status?: TripStatus | '' | null;
}

export interface CreateTripDto {
  readonly name: string;
  readonly year: number;
  readonly totalCapacity: number;
  readonly description?: string;
}

export interface UpdateTripDto {
  readonly name: string;
  readonly year: number;
  readonly totalCapacity: number;
  readonly description?: string;
}

export interface CreateTripDepartmentDto {
  readonly tripId: string;
  readonly departmentId: string;
  readonly allocatedCapacity: number;
  readonly coordinatorUserId?: string | null;
  readonly description?: string;
}
