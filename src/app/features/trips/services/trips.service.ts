import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Department,
  SystemUser,
  Trip,
  TripDepartment,
  TripSummary,
} from '../../../core/data/atms-domain.models';
import { PageResult } from '../../../shared/models/page-result.model';
import {
  CreateTripDepartmentDto,
  CreateTripDto,
  TripQueryRequest,
  UpdateTripDto,
} from '../models/trips.models';
import { TRIP_DATA_PROVIDER } from './trips.provider';

@Injectable({ providedIn: 'root' })
export class TripsService {
  private readonly provider = inject(TRIP_DATA_PROVIDER);

  getTrips(query: TripQueryRequest): Observable<PageResult<TripSummary>> {
    return this.provider.getTrips(query);
  }

  createTrip(dto: CreateTripDto): Observable<Trip> {
    return this.provider.createTrip(dto);
  }

  updateTrip(id: string, dto: UpdateTripDto): Observable<Trip> {
    return this.provider.updateTrip(id, dto);
  }

  openTrip(id: string): Observable<Trip> {
    return this.provider.openTrip(id);
  }

  closeTrip(id: string): Observable<Trip> {
    return this.provider.closeTrip(id);
  }

  deleteTrip(id: string): Observable<void> {
    return this.provider.deleteTrip(id);
  }

  getAvailableDepartmentsForTrip(tripId: string): Observable<readonly Department[]> {
    return this.provider.getAvailableDepartmentsForTrip(tripId);
  }

  getEligibleCoordinators(): Observable<readonly SystemUser[]> {
    return this.provider.getEligibleCoordinators();
  }

  addDepartmentToTrip(dto: CreateTripDepartmentDto): Observable<TripDepartment> {
    return this.provider.addDepartmentToTrip(dto);
  }
}
