import { Component, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SearchableSelectComponent, SelectOption } from '../../../shared/components/searchable-select/searchable-select.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { TripDetailsService } from '../services/trip-details.service';
import { TripDetailsSummary, TripDepartmentRow } from '../models/trip-details.models';
import { formatDate } from '../../../shared/utils/date.util';

type TabId = 'overview' | 'departments' | 'members' | 'documents';

const TABS: readonly { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'departments', label: 'Departments' },
  { id: 'members', label: 'Members' },
  { id: 'documents', label: 'Documents' },
];

interface TripDetailsData {
  trip: { createdAt: string; name: string };
  summary: TripDetailsSummary;
  departments: readonly TripDepartmentRow[];
}

@Component({
  selector: 'app-trip-details-page',
  standalone: true,
  imports: [
    CommonModule,
    PageHeaderComponent,
    SearchableSelectComponent,
    StatCardComponent,
    StatusBadgeComponent,
    DataTableComponent,
    LoadingStateComponent,
  ],
  template: `
    <app-page-header
      title="Trip Details"
      subtitle="Read-oriented overview of trip capacity, department progress, registrations, and documents."
    />

    <!-- Trip Selector -->
    <section class="atms-card p-3 mb-4">
      <div class="row g-3 align-items-end">
        <div class="col-12 col-md-5">
          <label class="form-label d-block small fw-medium">Select Trip Year</label>
          <app-searchable-select
            [options]="tripOptions()"
            [value]="selectedTripId()"
            (valueChange)="selectedTripId.set($event)"
            placeholder="Select a Trip Year..."
            [disabled]="loadingTrips()"
            ariaLabel="Trip Year"
          />
        </div>
        <div class="col-12 col-md-7 d-flex align-items-end">
          @if (!selectedTripId()) {
            <span class="text-muted small">
              Select a trip to view its details, department progress, and registration summary.
            </span>
          }
        </div>
      </div>
    </section>

    @if (selectedTripId(); as tripId) {
      @if (loadingDetails()) {
        <app-loading-state message="Loading trip details..." />
      } @else if (error()) {
        <div class="atms-card p-4 text-center">
          <div class="text-danger small">{{ error() }}</div>
        </div>
      } @else if (details(); as d) {
        <!-- Summary Stat Cards -->
        <div class="row g-3 mb-4">
          <div class="col-12 col-md-3">
            <app-stat-card
              label="Trip Year"
              [value]="d.summary.tripYear"
              icon="bi-calendar2-event"
              tone="primary"
            />
          </div>
          <div class="col-12 col-md-3">
            <app-stat-card
              label="Total Capacity"
              [value]="d.summary.totalCapacity"
              icon="bi-person-badge"
              tone="default"
            />
          </div>
          <div class="col-12 col-md-3">
            <app-stat-card
              label="Allocated Capacity"
              [value]="d.summary.allocatedCapacity"
              subtext="{{ d.summary.unallocatedCapacity }} unallocated"
              icon="bi-box-seam"
              tone="info"
            />
          </div>
          <div class="col-12 col-md-3">
            <app-stat-card
              label="Remaining Capacity"
              [value]="d.summary.remainingCapacity"
              subtext="Department traveler slots remaining"
              icon="bi-check2"
              tone="success"
            />
          </div>
          <div class="col-12 col-md-3">
            <app-stat-card
              label="Primary Members"
              [value]="d.summary.primaryMemberCount"
              icon="bi-person"
              tone="default"
            />
          </div>
          <div class="col-12 col-md-3">
            <app-stat-card
              label="Companions"
              [value]="d.summary.companionCount"
              icon="bi-people"
              tone="default"
            />
          </div>
          <div class="col-12 col-md-3">
            <app-stat-card
              label="Total Travelers"
              [value]="d.summary.totalTravelers"
              subtext="Primary + companions"
              icon="bi-person-fill"
              tone="primary"
            />
          </div>
          <div class="col-12 col-md-3">
            <app-stat-card
              label="Completion"
              [value]="d.summary.completionPercent + '%'"
              icon="bi-check-circle"
              tone="warning"
            />
          </div>
        </div>

        <!-- Trip Status Badge -->
        <div class="mb-4">
          <span class="badge text-bg-light border fs-6 ltr-value">
            {{ d.summary.status }}
          </span>
        </div>

        <!-- Tabs -->
        <div class="atms-card">
          <div class="atms-card-body">
            <ul class="nav nav-tabs mb-3" role="tablist">
              @for (tab of TABS; track tab.id) {
                <li class="nav-item" role="presentation">
                  <button
                    class="nav-link"
                    [class.active]="activeTab() === tab.id"
                    (click)="activeTab.set(tab.id)"
                    role="tab"
                    [attr.aria-selected]="activeTab() === tab.id"
                  >
                    {{ tab.label }}
                  </button>
                </li>
              }
            </ul>

            <div class="tab-content">
              <!-- Overview -->
              <div
                class="tab-pane fade"
                [class.show]="activeTab() === 'overview'"
                [class.active]="activeTab() === 'overview'"
                role="tabpanel"
              >
                <div class="row g-4">
                  <div class="col-12 col-lg-6">
                    <div class="atms-card p-3 h-100">
                      <div class="atms-section-title mb-3">Trip Summary</div>
                      <table class="table table-borderless align-middle small">
                        <tbody>
                          <tr>
                            <td class="text-muted" style="width: 45%;">Trip Name</td>
                            <td class="fw-medium text-dark">{{ d.summary.tripName }}</td>
                          </tr>
                          <tr>
                            <td class="text-muted">Status</td>
                            <td><app-status-badge [status]="d.summary.status" /></td>
                          </tr>
                          <tr>
                            <td class="text-muted">Created</td>
                            <td class="ltr-value">{{ formatDate(d.trip.createdAt) }}</td>
                          </tr>
                          <tr>
                            <td class="text-muted">Departments</td>
                            <td class="ltr-value">
                              {{ d.summary.departmentCount }} total ·
                              {{ d.summary.completedDepartmentCount }} completed
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div class="col-12 col-lg-6">
                    <div class="atms-card p-3 h-100">
                      <div class="atms-section-title mb-3">Capacity Distribution</div>
                      <div class="d-flex flex-column gap-2">
                        <div class="d-flex justify-content-between mb-1">
                          <span class="text-muted small">Allocated</span>
                          <span class="ltr-value fw-medium">{{ d.summary.allocatedCapacity }}</span>
                        </div>
                        <div class="progress" style="height: 10px;">
                          <div
                            class="progress-bar bg-primary"
                            role="progressbar"
                            [style.inline-size.%]="
                              d.summary.totalCapacity > 0
                                ? (d.summary.allocatedCapacity / d.summary.totalCapacity) * 100
                                : 0
                            "
                          ></div>
                        </div>
                        <div class="d-flex justify-content-between mb-1">
                          <span class="text-muted small">Registered Travelers</span>
                          <span class="ltr-value fw-medium">{{ d.summary.totalTravelers }}</span>
                        </div>
                        <div class="progress" style="height: 10px;">
                          <div
                            class="progress-bar bg-success"
                            role="progressbar"
                            [style.inline-size.%]="
                              d.summary.totalCapacity > 0
                                ? (d.summary.totalTravelers / d.summary.totalCapacity) * 100
                                : 0
                            "
                          ></div>
                        </div>
                        <div class="d-flex justify-content-between mb-1">
                          <span class="text-muted small">Remaining</span>
                          <span class="ltr-value fw-medium">{{ d.summary.remainingCapacity }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Departments -->
              <div
                class="tab-pane fade"
                [class.show]="activeTab() === 'departments'"
                [class.active]="activeTab() === 'departments'"
                role="tabpanel"
              >
                <app-data-table
                  [columns]="departmentColumns"
                  [rows]="d.departments"
                  [totalCount]="d.departments.length"
                  [page]="1"
                  [pageSize]="50"
                  [showPagination]="false"
                >
                  <ng-template tableCell key="department" let-row>
                    <div class="fw-medium text-dark">{{ row.departmentName }}</div>
                    <div class="text-muted small ltr-value">{{ row.departmentCode }}</div>
                  </ng-template>
                  <ng-template tableCell key="status" let-row>
                    <app-status-badge [status]="row.status" />
                  </ng-template>
                  <ng-template tableCell key="coordinator" let-row>
                    <span class="ltr-value">{{ row.coordinatorName ?? 'Unassigned' }}</span>
                  </ng-template>
                </app-data-table>
              </div>

              <!-- Members -->
              <div
                class="tab-pane fade"
                [class.show]="activeTab() === 'members'"
                [class.active]="activeTab() === 'members'"
                role="tabpanel"
              >
                <div class="atms-card p-3">
                  <div class="text-muted small">
                    Member assignments for <strong>{{ d.summary.tripName }}</strong>. Use
                    <strong>Assignment List</strong> to search, edit, or withdraw registrations.
                  </div>
                </div>
              </div>

              <!-- Documents -->
              <div
                class="tab-pane fade"
                [class.show]="activeTab() === 'documents'"
                [class.active]="activeTab() === 'documents'"
                role="tabpanel"
              >
                <div class="atms-card p-3">
                  <div class="text-muted small">
                    Documents attached to member assignments. View/download via
                    <strong>Assignment List</strong>. Real file storage is deferred to backend integration.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      }
    }
  `,
  styles: [
    `
      .atms-card-body {
        padding: var(--atms-space-4);
      }
    `,
  ],
})
export class TripDetailsPageComponent {
  private readonly tripDetailsService = inject(TripDetailsService);

  protected readonly trips = signal<readonly { id: string; name: string; year: number }[]>([]);
  protected readonly selectedTripId = signal<string | null>(null);
  protected readonly details = signal<TripDetailsData | null>(null);
  protected readonly loadingTrips = signal<boolean>(false);
  protected readonly loadingDetails = signal<boolean>(false);
  protected readonly error = signal<string | null>(null);
  protected readonly activeTab = signal<TabId>('overview');

  protected readonly TABS = TABS;
  protected readonly formatDate = formatDate;

  protected readonly tripOptions = computed<readonly SelectOption<string>[]>(() =>
    this.trips().map((t) => ({
      value: t.id,
      label: `${t.name} (${t.year})`,
      sublabelLtr: true,
    })),
  );

  protected readonly departmentColumns = [
    { key: 'department', label: 'Department', sortable: true },
    { key: 'allocatedCapacity', label: 'Allocated', type: 'number', align: 'center', width: '110px' },
    { key: 'primaryMemberCount', label: 'Primary', type: 'number', align: 'center', width: '100px' },
    { key: 'companionCount', label: 'Companions', type: 'number', align: 'center', width: '110px' },
    { key: 'totalTravelers', label: 'Travelers', type: 'number', align: 'center', width: '110px' },
    { key: 'remainingCapacity', label: 'Remaining', type: 'number', align: 'center', width: '120px' },
    { key: 'status', label: 'Status', type: 'status', align: 'center', width: '120px' },
    { key: 'coordinator', label: 'Coordinator', align: 'start', width: '180px' },
  ] as const;

  constructor() {
    this.loadTrips();

    effect(() => {
      const tripId = this.selectedTripId();
      if (tripId) {
        this.loadDetails(tripId);
      } else {
        this.details.set(null);
        this.error.set(null);
      }
    });
  }

  private loadTrips(): void {
    this.loadingTrips.set(true);
    this.tripDetailsService.getTripsForDropdown().subscribe({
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

  private loadDetails(tripId: string): void {
    this.loadingDetails.set(true);
    this.error.set(null);
    this.tripDetailsService.getTripDetails(tripId).subscribe({
      next: (result) => {
        this.details.set({
          trip: { createdAt: result.trip.createdAt, name: result.trip.name },
          summary: result.summary,
          departments: result.departments,
        });
        this.loadingDetails.set(false);
      },
      error: (err) => {
        this.error.set(err.message || 'Failed to load trip details.');
        this.loadingDetails.set(false);
      },
    });
  }
}
