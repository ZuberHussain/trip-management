import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SearchableSelectComponent, SelectOption } from '../../../shared/components/searchable-select/searchable-select.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ReportsService } from '../services/reports.service';
import { PermissionService } from '../../../core/auth/permission.service';
import { PERMISSIONS } from '../../../core/auth/permission.constants';
import {
  ReportDefinition,
  ReportPreview,
  ReportSelection,
  REPORT_DEFINITIONS,
  EMPTY_REPORT_SELECTION,
  ReportType,
} from '../models/reports.models';
import { formatDateTime } from '../../../shared/utils/date.util';

export type ExportFormat = 'pdf' | 'excel';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [
    CommonModule,
    PageHeaderComponent,
    SearchableSelectComponent,
    StatCardComponent,
    ConfirmDialogComponent,
  ],
  template: `
    <app-page-header
      title="Reports"
      subtitle="Select a Trip Year and report type to preview. PDF/Excel export is a placeholder deferred to backend integration."
    />

    <!-- Selection Panel -->
    <section class="atms-card p-3 mb-4">
      <div class="row g-3 align-items-end">
        <div class="col-12 col-md-5">
          <label class="form-label d-block small fw-medium">Trip Year <span class="text-muted">*</span></label>
          <app-searchable-select
            [options]="tripOptions()"
            [value]="selection().tripId"
            (valueChange)="onTripChange($event)"
            placeholder="Select Trip Year..."
            [disabled]="loadingTrips()"
            ariaLabel="Trip Year"
          />
        </div>
        <div class="col-12 col-md-7 d-flex align-items-end gap-2">
          <button
            type="button"
            class="btn btn-sm btn-primary"
            [disabled]="!canGenerate()"
            (click)="generatePreview()"
          >
            <i class="bi bi-card-heading me-1" aria-hidden="true"></i>
            Generate Preview
          </button>
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary"
            (click)="resetSelection()"
          >
            Reset
          </button>
        </div>
      </div>
    </section>

    @if (!canViewReports()) {
      <div class="atms-card p-4 text-center text-muted">
        <i class="bi bi-shield-lock fs-4 mb-2" aria-hidden="true"></i>
        <div>Report viewing is not available for your profile.</div>
      </div>
    } @else {
      <!-- Report Type Cards -->
      <div class="mb-4">
        <div class="atms-section-title mb-3">Report Types</div>
        <div class="row g-3">
          @for (def of reportDefinitions(); track def.id) {
            @if (canView(def)) {
              <div class="col-12 col-md-6 col-lg-4">
                <div
                  class="atms-card p-3 h-100 d-flex flex-column"
                  [class.border-primary]="selectedReportType() === def.id"
                  [class.bg-light]="selectedReportType() === def.id"
                >
                  <div class="d-flex align-items-center gap-2 mb-2">
                    <i class="bi {{ def.icon }} fs-4 text-primary" aria-hidden="true"></i>
                    <span class="fw-semibold text-dark">{{ def.title }}</span>
                  </div>
                  <div class="text-muted small mb-2 flex-grow-1">{{ def.description }}</div>

                  <div class="d-flex flex-wrap gap-2 mt-auto">
                    <button
                      type="button"
                      class="btn btn-sm btn-outline-primary flex-fill"
                      [disabled]="!selection().tripId || !canGenerate(def)"
                      (click)="selectReport(def.id)"
                    >
                      <i class="bi bi-card-text me-1" aria-hidden="true"></i>
                      Select
                    </button>
                  </div>
                </div>
              </div>
            }
          }
        </div>
      </div>

      <!-- Preview Results -->
      @if (preview(); as p) {
        <section class="atms-card p-3 mb-4">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <div>
              <div class="fw-semibold text-dark">Preview: {{ p.reportType }}</div>
              <div class="text-muted small">Trip: {{ p.tripId }} · Generated: {{ formatDateTime(p.generatedAt) }}</div>
            </div>
            <div class="d-flex gap-2">
              <app-stat-card
                label="Records"
                [value]="p.recordCount"
                tone="primary"
                subtext="Placeholder — real export deferred to backend"
              />
            </div>
          </div>

          <div class="alert alert-info border small py-2 mb-3">
            <i class="bi bi-info-circle me-1" aria-hidden="true"></i>
            This is a mock preview. No real PDF/Excel file is generated in frontend-only mode.
          </div>

          <div class="d-flex gap-2">
            <button
              type="button"
              class="btn btn-sm btn-outline-primary"
              [disabled]="!canExport(p.reportType)"
              (click)="exportReport('pdf')"
            >
              <i class="bi bi-file-earmark-pdf me-1" aria-hidden="true"></i>
              Export PDF
            </button>
            <button
              type="button"
              class="btn btn-sm btn-outline-success"
              [disabled]="!canExport(p.reportType)"
              (click)="exportReport('excel')"
            >
              <i class="bi bi-file-earmark-excel me-1" aria-hidden="true"></i>
              Export Excel
            </button>
          </div>
        </section>
      }

      <!-- Empty state when nothing selected -->
      @if (!preview() && selection().tripId && selectedReportType()) {
        <div class="atms-card p-4 text-center text-muted">
          <i class="bi bi-card-text fs-4 mb-2" aria-hidden="true"></i>
          <div>Click <strong>Generate Preview</strong> to create a report preview.</div>
        </div>
      }
    }

    <!-- Export confirmation (placeholder) -->
    <app-confirm-dialog
      [open]="exportConfirmOpen()"
      [title]="'Export Report'"
      [message]="
        'Exporting ' + exportFormat + ' report for ' + (preview()?.reportType ?? '') + '. Real file generation is deferred to backend integration.'
      "
      [confirmLabel]="'Export'"
      [variant]="'primary'"
      [loading]="exporting()"
      (confirmed)="onConfirmExport()"
      (cancelled)="exportConfirmOpen.set(false)"
    />
  `,
  styles: [],
})
export class ReportsPageComponent {
  readonly PERMISSIONS = PERMISSIONS;

  private readonly reportsService = inject(ReportsService);
  private readonly permissionService = inject(PermissionService);

  protected readonly trips = signal<readonly { id: string; name: string; year: number }[]>([]);
  protected readonly selection = signal<ReportSelection>(EMPTY_REPORT_SELECTION);
  protected readonly preview = signal<ReportPreview | null>(null);
  protected readonly loadingTrips = signal<boolean>(false);
  protected readonly generating = signal<boolean>(false);
  protected readonly exporting = signal<boolean>(false);
  protected readonly exportConfirmOpen = signal<boolean>(false);

  protected readonly reportDefinitions = computed(() => REPORT_DEFINITIONS);
  protected readonly selectedReportType = computed(() => this.selection().reportType);

  protected readonly tripOptions = computed<readonly SelectOption<string>[]>(() =>
    this.trips().map((t) => ({
      value: t.id,
      label: `${t.name} (${t.year})`,
      sublabelLtr: true,
    })),
  );

  protected readonly canViewReports = computed(() =>
    this.permissionService.hasPermission(PERMISSIONS.TRIP_REPORT_VIEW),
  );

  constructor() {
    this.loadTrips();
  }

  private loadTrips(): void {
    this.loadingTrips.set(true);
    this.reportsService.getTripsForDropdown().subscribe({
      next: (list) => {
        this.trips.set(
          list.map((t) => ({ id: t.id, name: t.name, year: t.year })),
        );
        this.loadingTrips.set(false);
      },
      error: () => {
        this.loadingTrips.set(false);
      },
    });
  }

  protected onTripChange(tripId: string | null): void {
    this.selection.update((s) => ({ ...s, tripId }));
    this.preview.set(null);
  }

  protected selectReport(reportType: ReportType): void {
    this.selection.update((s) => ({ ...s, reportType }));
    this.preview.set(null);
  }

  protected resetSelection(): void {
    this.selection.set(EMPTY_REPORT_SELECTION);
    this.preview.set(null);
  }

  protected canView(def: ReportDefinition): boolean {
    return this.permissionService.hasPermission(def.viewPermission);
  }

  protected canGenerate(def?: ReportDefinition): boolean {
    const d = def ?? this.reportDefinitions().find((r) => r.id === this.selectedReportType());
    if (!d) {
      return false;
    }
    return !!this.selection().tripId && this.permissionService.hasPermission(d.generatePermission);
  }

  protected canExport(reportType: ReportType): boolean {
    const def = this.reportDefinitions().find((r) => r.id === reportType);
    return !!def && this.permissionService.hasPermission(def.exportPermission);
  }

  protected generatePreview(): void {
    const d = this.reportDefinitions().find((r) => r.id === this.selectedReportType());
    if (!d || !this.selection().tripId || !this.canGenerate(d)) {
      return;
    }
    this.generating.set(true);
    this.reportsService
      .generatePreview({
        tripId: this.selection().tripId!,
        reportType: d.id,
      })
      .subscribe({
        next: (result) => {
          this.preview.set(result);
          this.generating.set(false);
        },
        error: () => {
          this.generating.set(false);
        },
      });
  }

  protected exportFormat = 'pdf';

  protected exportReport(format: ExportFormat): void {
    this.exportFormat = format;
    this.exportConfirmOpen.set(true);
  }

  protected onConfirmExport(): void {
    this.exporting.set(true);
    // Placeholder: real export is backend-owned. Simulate completion.
    setTimeout(() => {
      this.exporting.set(false);
      this.exportConfirmOpen.set(false);
    }, 600);
  }

  protected formatDateTime = formatDateTime;
}
