import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { TripSummary } from '../../../core/data/atms-domain.models';
import {
  ReportDefinition,
  ReportPreview,
  ReportSelection,
} from '../models/reports.models';
import { REPORTS_PROVIDER } from './reports.provider';

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private readonly provider = inject(REPORTS_PROVIDER);

  getTripsForDropdown(): Observable<readonly TripSummary[]> {
    return this.provider.getTripsForDropdown();
  }

  getReportDefinitions(): readonly ReportDefinition[] {
    return this.provider.getReportDefinitions();
  }

  generatePreview(selection: ReportSelection): Observable<ReportPreview> {
    return this.provider.generatePreview(selection);
  }
}
