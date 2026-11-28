import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ChartConfiguration, ChartType } from 'chart.js';
import { APP_POLICY_CONFIG } from '../../../core/config/api.config';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { ChartCanvasComponent } from '../components/chart-canvas.component';
import { DashboardStatisticsDto } from '../models/dashboard.models';
import { DashboardService } from '../services/dashboard.service';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    PageHeaderComponent,
    StatCardComponent,
    LoadingStateComponent,
    ErrorStateComponent,
    EmptyStateComponent,
    ChartCanvasComponent,
  ],
  template: `
    <app-page-header
      title="Dashboard"
      subtitle="Executive overview of annual trip years, allocated capacity, and registration progress."
    >
      <button type="button" class="btn btn-sm btn-outline-secondary" (click)="load()" [disabled]="loading()">
        <i class="bi bi-arrow-clockwise me-1" aria-hidden="true"></i>
        Refresh
      </button>
    </app-page-header>

    @if (loading()) {
      <app-loading-state message="Loading trip statistics..." />
    } @else if (error()) {
      <app-error-state [message]="error()!" (retry)="load()" />
    } @else if (stats(); as s) {
      @if (s.totalTrips === 0) {
        <app-empty-state
          title="No trip data available"
          message="Create a Trip Year from the Trips module to populate dashboard statistics."
          icon="bi-bar-chart"
        />
      } @else {
        <!-- Primary Summary Band -->
        <section aria-label="Trip lifecycle counts" class="mb-4">
          <div class="row g-3">
            <div class="col-6 col-xl-3">
              <app-stat-card
                label="Total Trips"
                [value]="s.totalTrips"
                subtext="All configured trip years"
                icon="bi-calendar2-event"
                tone="primary"
              />
            </div>
            <div class="col-6 col-xl-3">
              <app-stat-card
                label="Draft Trips"
                [value]="s.draftTrips"
                subtext="Setup in progress"
                icon="bi-pencil-square"
                tone="default"
              />
            </div>
            <div class="col-6 col-xl-3">
              <app-stat-card
                label="Open Trips"
                [value]="s.openTrips"
                subtext="Active registration"
                icon="bi-unlock"
                tone="success"
              />
            </div>
            <div class="col-6 col-xl-3">
              <app-stat-card
                label="Closed Trips"
                [value]="s.closedTrips"
                subtext="Locked & archived"
                icon="bi-lock"
                tone="info"
              />
            </div>
          </div>
        </section>

        <!-- Capacity & Traveler Metrics -->
        <section aria-label="Capacity and traveler metrics" class="mb-4">
          <div class="atms-card p-3">
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <h2 class="atms-section-title mb-0">Capacity &amp; Traveler Totals</h2>
              <span class="badge text-bg-light border">
                Policy: {{ policy.capacityPolicy === 'totalTravelers' ? 'Total Travelers Count' : 'Primary Members Only' }}
              </span>
            </div>
            <div class="row g-3">
              <div class="col-6 col-md-4 col-xl-2">
                <div class="p-3 rounded border bg-light h-100">
                  <div class="atms-muted-label">Total Capacity</div>
                  <div class="fs-4 fw-semibold ltr-value mt-1">{{ s.totalCapacity }}</div>
                </div>
              </div>
              <div class="col-6 col-md-4 col-xl-2">
                <div class="p-3 rounded border bg-light h-100">
                  <div class="atms-muted-label">Allocated</div>
                  <div class="fs-4 fw-semibold ltr-value mt-1">{{ s.allocatedCapacity }}</div>
                  <div class="text-muted" style="font-size: 0.75rem;">
                    Unallocated: <span class="ltr-value">{{ s.unallocatedCapacity }}</span>
                  </div>
                </div>
              </div>
              <div class="col-6 col-md-4 col-xl-2">
                <div class="p-3 rounded border bg-light h-100">
                  <div class="atms-muted-label">Primary Members</div>
                  <div class="fs-4 fw-semibold ltr-value mt-1">{{ s.primaryMembers }}</div>
                </div>
              </div>
              <div class="col-6 col-md-4 col-xl-2">
                <div class="p-3 rounded border bg-light h-100">
                  <div class="atms-muted-label">Companions</div>
                  <div class="fs-4 fw-semibold ltr-value mt-1">{{ s.companions }}</div>
                </div>
              </div>
              <div class="col-6 col-md-4 col-xl-2">
                <div class="p-3 rounded border bg-light h-100">
                  <div class="atms-muted-label">Total Travelers</div>
                  <div class="fs-4 fw-semibold text-primary ltr-value mt-1">{{ s.totalTravelers }}</div>
                </div>
              </div>
              <div class="col-6 col-md-4 col-xl-2">
                <div class="p-3 rounded border bg-light h-100">
                  <div class="atms-muted-label">Remaining Capacity</div>
                  <div class="fs-4 fw-semibold text-success ltr-value mt-1">{{ s.remainingCapacity }}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Charts Section (Statistics Only, No Data Tables) -->
        <section aria-label="Visualizations" class="row g-3">
          <div class="col-12 col-lg-7">
            <div class="atms-card p-3 h-100">
              <div class="mb-3">
                <h2 class="atms-section-title">Capacity &amp; Registration by Trip Year</h2>
                <p class="atms-muted-label mb-0">
                  Comparison of total trip capacity, department allocations, primary members, and companions.
                </p>
              </div>
              <app-chart-canvas
                [config]="capacityChartConfig()"
                [height]="260"
                ariaLabel="Capacity and registration comparison chart"
              />
            </div>
          </div>

          <div class="col-12 col-lg-5">
            <div class="atms-card p-3 h-100 d-flex flex-column justify-content-between gap-3">
              <div>
                <h2 class="atms-section-title">Trip Status Distribution</h2>
                <p class="atms-muted-label mb-3">Lifecycle state across all Trip Years.</p>
                <app-chart-canvas
                  [config]="statusChartConfig()"
                  [height]="190"
                  ariaLabel="Trip status distribution chart"
                />
              </div>

              <div class="pt-3 border-top">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="fw-semibold small">Department Completion Overview</span>
                  <span class="text-muted small ltr-value">
                    {{ s.departmentCompletion.completedCount }} / {{ s.departmentCompletion.totalCount }} Completed
                  </span>
                </div>
                <div class="progress mb-2" style="block-size: 10px;">
                  <div
                    class="progress-bar bg-success"
                    [style.inline-size.%]="completionPercent(s.departmentCompletion.completedCount, s.departmentCompletion.totalCount)"
                    title="Completed"
                  ></div>
                  <div
                    class="progress-bar bg-warning"
                    [style.inline-size.%]="completionPercent(s.departmentCompletion.inProgressCount, s.departmentCompletion.totalCount)"
                    title="In Progress"
                  ></div>
                  <div
                    class="progress-bar bg-secondary"
                    [style.inline-size.%]="completionPercent(s.departmentCompletion.pendingCount, s.departmentCompletion.totalCount)"
                    title="Pending"
                  ></div>
                </div>
                <div class="d-flex flex-wrap gap-3 small text-muted">
                  <span>
                    <i class="bi bi-check-circle text-success me-1" aria-hidden="true"></i>
                    Completed: <strong class="ltr-value">{{ s.departmentCompletion.completedCount }}</strong>
                  </span>
                  <span>
                    <i class="bi bi-arrow-repeat text-warning me-1" aria-hidden="true"></i>
                    In Progress: <strong class="ltr-value">{{ s.departmentCompletion.inProgressCount }}</strong>
                  </span>
                  <span>
                    <i class="bi bi-hourglass-split text-secondary me-1" aria-hidden="true"></i>
                    Pending: <strong class="ltr-value">{{ s.departmentCompletion.pendingCount }}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      }
    }
  `,
})
export class DashboardPageComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  protected readonly policy = inject(APP_POLICY_CONFIG);

  protected readonly loading = signal<boolean>(true);
  protected readonly error = signal<string | null>(null);
  protected readonly stats = signal<DashboardStatisticsDto | null>(null);

  protected readonly capacityChartConfig = computed<ChartConfiguration<ChartType>>(() => {
    const s = this.stats();
    const points = s?.capacityByTrip ?? [];
    return {
      type: 'bar',
      data: {
        labels: points.map((p) => p.tripName),
        datasets: [
          {
            label: 'Total Capacity',
            data: points.map((p) => p.totalCapacity),
            backgroundColor: '#cbd5e1',
          },
          {
            label: 'Allocated Capacity',
            data: points.map((p) => p.allocatedCapacity),
            backgroundColor: '#1e40af',
          },
          {
            label: 'Primary Members',
            data: points.map((p) => p.primaryMembers),
            backgroundColor: '#047857',
          },
          {
            label: 'Companions',
            data: points.map((p) => p.companions),
            backgroundColor: '#d97706',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
        },
        scales: {
          y: { beginAtZero: true },
        },
      },
    };
  });

  protected readonly statusChartConfig = computed<ChartConfiguration<ChartType>>(() => {
    const s = this.stats();
    return {
      type: 'doughnut',
      data: {
        labels: ['Draft', 'Open', 'Closed'],
        datasets: [
          {
            data: [s?.draftTrips ?? 0, s?.openTrips ?? 0, s?.closedTrips ?? 0],
            backgroundColor: ['#64748b', '#047857', '#0369a1'],
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
        },
      },
    };
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.dashboardService.getStatistics().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load dashboard statistics.');
        this.loading.set(false);
      },
    });
  }

  protected completionPercent(count: number, total: number): number {
    if (total <= 0) {
      return 0;
    }
    return Math.round((count / total) * 100);
  }
}
