import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DashboardStatisticsDto } from '../models/dashboard.models';
import { DASHBOARD_DATA_PROVIDER } from './dashboard.provider';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly provider = inject(DASHBOARD_DATA_PROVIDER);

  getStatistics(): Observable<DashboardStatisticsDto> {
    return this.provider.getStatistics();
  }
}
