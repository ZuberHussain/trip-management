import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Trip, TripSummary } from '../../../core/data/atms-domain.models';
import { TripDetailsSummary, TripDepartmentRow } from '../models/trip-details.models';
import { TRIP_DETAILS_PROVIDER } from './trip-details.provider';

export interface TripDetailsResult {
  readonly trip: Trip;
  readonly summary: TripDetailsSummary;
  readonly departments: readonly TripDepartmentRow[];
}

@Injectable({ providedIn: 'root' })
export class TripDetailsService {
  private readonly provider = inject(TRIP_DETAILS_PROVIDER);

  getTripsForDropdown(): Observable<readonly TripSummary[]> {
    return this.provider.getTripsForDropdown();
  }

  getTripDetails(tripId: string): Observable<TripDetailsResult> {
    return this.provider.getTripDetails(tripId);
  }
}
