import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PERMISSIONS } from '../../../core/auth/permission.constants';
import { APP_POLICY_CONFIG } from '../../../core/config/api.config';
import { TripStatus, TripSummary } from '../../../core/data/atms-domain.models';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { DataTableComponent, TableCellDirective } from '../../../shared/components/data-table/data-table.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SearchInputComponent } from '../../../shared/components/search-input/search-input.component';
import { HasPermissionDirective } from '../../../shared/directives/has-permission.directive';
import { SortDirection } from '../../../shared/models/page-request.model';
import { TableActionItem, TableColumn } from '../../../shared/models/table-column.model';
import { NotificationService } from '../../../shared/services/notification.service';
import { DepartmentTripFormModalComponent } from '../components/department-trip-form/department-trip-form-modal.component';
import { TripFormModalComponent } from '../components/trip-form/trip-form-modal.component';
import { TripsService } from '../services/trips.service';

interface PendingConfirmAction {
  readonly type: 'open' | 'close' | 'delete';
  readonly trip: TripSummary;
  readonly title: string;
  readonly message: string;
  readonly warningNote?: string;
  readonly confirmLabel: string;
  readonly variant: 'primary' | 'danger' | 'warning' | 'success';
}

@Component({
  selector: 'app-trips-page',
  standalone: true,
  imports: [
    FormsModule,
    PageHeaderComponent,
    SearchInputComponent,
    DataTableComponent,
    TableCellDirective,
    HasPermissionDirective,
    TripFormModalComponent,
    DepartmentTripFormModalComponent,
    ConfirmDialogComponent,
  ],
  template: `
    <app-page-header
      title="Trips"
      subtitle="Manage annual trip years, capacity limits, department allocations, and lifecycle status."
    >
      <button
        *hasPermission="PERMISSIONS.TRIP_CREATE"
        type="button"
        class="btn btn-sm btn-primary"
        (click)="openCreateModal()"
      >
        <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>
        Add Trip
      </button>
    </app-page-header>

    <!-- Search & Filters -->
    <div class="atms-card p-3 mb-3">
      <div class="row g-2 align-items-end">
        <div class="col-12 col-md-5">
          <label class="form-label">Search Trip Name / Year</label>
          <app-search-input
            [(value)]="searchText"
            placeholder="Search by name, year, or notes..."
            ariaLabel="Search trips"
            (submitted)="applyFilters()"
          />
        </div>

        <div class="col-6 col-md-2">
          <label for="filterYear" class="form-label">Year</label>
          <input
            id="filterYear"
            type="number"
            class="form-control form-control-sm ltr-value"
            placeholder="All years"
            [(ngModel)]="yearFilter"
          />
        </div>

        <div class="col-6 col-md-3">
          <label for="filterStatus" class="form-label">Status</label>
          <select id="filterStatus" class="form-select form-select-sm" [(ngModel)]="statusFilter">
            <option value="">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Open">Open</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <div class="col-12 col-md-2 d-flex gap-2">
          <button type="button" class="btn btn-sm btn-primary flex-grow-1" (click)="applyFilters()">
            Search
          </button>
          <button type="button" class="btn btn-sm btn-outline-secondary" (click)="resetFilters()">
            Reset
          </button>
        </div>
      </div>
    </div>

    <!-- Reusable Trips DataTable -->
    <app-data-table
      [columns]="columns"
      [rows]="trips()"
      [actions]="rowActions"
      [totalCount]="totalCount()"
      [page]="page()"
      [pageSize]="pageSize()"
      [sortBy]="sortBy()"
      [sortDirection]="sortDirection()"
      [loading]="loading()"
      [error]="error()"
      emptyTitle="No matching trips"
      emptyMessage="No annual trip years match your filters."
      (sortChange)="onSort($event)"
      (pageChange)="onPageChange($event)"
      (retry)="loadTrips()"
    >
      <ng-template tableCell="travelers" let-row>
        <div class="small">
          <span class="fw-semibold ltr-value">{{ row.totalTravelers }}</span>
          <span class="text-muted ms-1 ltr-value">
            ({{ row.primaryMemberCount }}P + {{ row.companionCount }}C)
          </span>
        </div>
      </ng-template>
    </app-data-table>

    <!-- Add / Edit Trip Modal -->
    <app-trip-form-modal
      [open]="tripModalOpen()"
      [trip]="selectedTripForEdit()"
      (closed)="tripModalOpen.set(false)"
      (saved)="onModalSaved()"
    />

    <!-- Add Department Trip Modal -->
    <app-department-trip-form-modal
      [open]="deptModalOpen()"
      [trip]="selectedTripForDept()"
      (closed)="deptModalOpen.set(false)"
      (saved)="onModalSaved()"
    />

    <!-- Status / Delete Confirmation -->
    @if (pendingConfirm(); as confirm) {
      <app-confirm-dialog
        [open]="true"
        [title]="confirm.title"
        [message]="confirm.message"
        [warningNote]="confirm.warningNote"
        [confirmLabel]="confirm.confirmLabel"
        [variant]="confirm.variant"
        [loading]="confirmBusy()"
        (confirmed)="executeConfirm()"
        (cancelled)="pendingConfirm.set(null)"
      />
    }
  `,
})
export class TripsPageComponent implements OnInit {
  private readonly tripsService = inject(TripsService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly policy = inject(APP_POLICY_CONFIG);

  protected readonly PERMISSIONS = PERMISSIONS;

  protected readonly searchText = signal<string>('');
  protected readonly yearFilter = signal<number | null>(null);
  protected readonly statusFilter = signal<TripStatus | ''>('');

  protected readonly page = signal<number>(1);
  protected readonly pageSize = signal<number>(10);
  protected readonly sortBy = signal<string>('year');
  protected readonly sortDirection = signal<SortDirection>('desc');

  protected readonly loading = signal<boolean>(true);
  protected readonly error = signal<string | null>(null);
  protected readonly trips = signal<readonly TripSummary[]>([]);
  protected readonly totalCount = signal<number>(0);

  protected readonly tripModalOpen = signal<boolean>(false);
  protected readonly selectedTripForEdit = signal<TripSummary | null>(null);

  protected readonly deptModalOpen = signal<boolean>(false);
  protected readonly selectedTripForDept = signal<TripSummary | null>(null);

  protected readonly pendingConfirm = signal<PendingConfirmAction | null>(null);
  protected readonly confirmBusy = signal<boolean>(false);

  protected readonly columns: readonly TableColumn<TripSummary>[] = [
    { key: 'name', label: 'Trip Name', sortable: true },
    { key: 'year', label: 'Year', sortable: true, type: 'ltr' },
    { key: 'totalCapacity', label: 'Total Capacity', sortable: true, type: 'number' },
    { key: 'allocatedCapacity', label: 'Allocated', sortable: true, type: 'number' },
    { key: 'travelers', label: 'Travelers (P+C)', type: 'custom' },
    { key: 'remainingCapacity', label: 'Remaining', sortable: true, type: 'number' },
    { key: 'status', label: 'Status', sortable: true, type: 'status' },
  ];

  protected readonly rowActions: readonly TableActionItem<TripSummary>[] = [
    {
      id: 'view',
      label: 'View Details',
      icon: 'bi-journal-text',
      requiredPermissions: [PERMISSIONS.TRIP_DETAILS_VIEW],
      handler: (row) => void this.router.navigate(['/trip-details', row.id]),
    },
    {
      id: 'edit',
      label: 'Edit Trip',
      icon: 'bi-pencil',
      requiredPermissions: [PERMISSIONS.TRIP_UPDATE],
      isVisible: (row) => row.status !== 'Closed',
      handler: (row) => {
        this.selectedTripForEdit.set(row);
        this.tripModalOpen.set(true);
      },
    },
    {
      id: 'add-dept',
      label: 'Add Department Trip',
      icon: 'bi-diagram-3',
      requiredPermissions: [PERMISSIONS.TRIP_DEPARTMENT_CREATE],
      isVisible: (row) => row.status !== 'Closed',
      isDisabled: (row) => row.unallocatedCapacity <= 0,
      handler: (row) => {
        this.selectedTripForDept.set(row);
        this.deptModalOpen.set(true);
      },
    },
    {
      id: 'open',
      label: 'Open Trip',
      icon: 'bi-unlock',
      variant: 'success',
      requiredPermissions: [PERMISSIONS.TRIP_OPEN],
      isVisible: (row) => row.status === 'Draft',
      handler: (row) => this.promptOpenTrip(row),
    },
    {
      id: 'close',
      label: 'Close Trip',
      icon: 'bi-lock',
      variant: 'primary',
      requiredPermissions: [PERMISSIONS.TRIP_CLOSE],
      isVisible: (row) => row.status === 'Open',
      handler: (row) => this.promptCloseTrip(row),
    },
    {
      id: 'delete',
      label: 'Delete Draft',
      icon: 'bi-trash',
      variant: 'danger',
      requiredPermissions: [PERMISSIONS.TRIP_DELETE],
      isVisible: (row) => row.status === 'Draft' && row.departmentCount === 0,
      handler: (row) => this.promptDeleteTrip(row),
    },
  ];

  ngOnInit(): void {
    this.loadTrips();
  }

  protected loadTrips(): void {
    this.loading.set(true);
    this.error.set(null);

    this.tripsService
      .getTrips({
        page: this.page(),
        pageSize: this.pageSize(),
        sortBy: this.sortBy(),
        sortDirection: this.sortDirection(),
        search: this.searchText(),
        year: this.yearFilter(),
        status: this.statusFilter(),
      })
      .subscribe({
        next: (result) => {
          this.trips.set(result.items);
          this.totalCount.set(result.totalCount);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Failed to load trips.');
          this.loading.set(false);
        },
      });
  }

  protected applyFilters(): void {
    this.page.set(1);
    this.loadTrips();
  }

  protected resetFilters(): void {
    this.searchText.set('');
    this.yearFilter.set(null);
    this.statusFilter.set('');
    this.page.set(1);
    this.loadTrips();
  }

  protected onSort(event: { sortBy: string; sortDirection: SortDirection }): void {
    this.sortBy.set(event.sortBy);
    this.sortDirection.set(event.sortDirection);
    this.loadTrips();
  }

  protected onPageChange(nextPage: number): void {
    this.page.set(nextPage);
    this.loadTrips();
  }

  protected openCreateModal(): void {
    this.selectedTripForEdit.set(null);
    this.tripModalOpen.set(true);
  }

  protected onModalSaved(): void {
    this.tripModalOpen.set(false);
    this.deptModalOpen.set(false);
    this.loadTrips();
  }

  private promptOpenTrip(trip: TripSummary): void {
    this.pendingConfirm.set({
      type: 'open',
      trip,
      title: 'Open Trip for Registration',
      message: `Are you sure you want to open "${trip.name}" (${trip.year})? Coordinators will be able to register members into their assigned departments.`,
      warningNote:
        trip.departmentCount === 0
          ? 'This trip currently has 0 allocated departments. Opening will fail until at least one department is added.'
          : undefined,
      confirmLabel: 'Open Trip',
      variant: 'success',
    });
  }

  private promptCloseTrip(trip: TripSummary): void {
    const incompleteCount = trip.departmentCount - trip.completedDepartmentCount;
    const warning =
      incompleteCount > 0
        ? this.policy.requireAllDepartmentsCompletedToClose
          ? `${incompleteCount} department(s) are not yet Completed. Policy blocks closure until all departments complete.`
          : `${incompleteCount} department(s) are not yet marked Completed. Closing locks all registrations.`
        : 'Once closed, all member and companion edits are locked.';

    this.pendingConfirm.set({
      type: 'close',
      trip,
      title: 'Close Trip Year',
      message: `Close "${trip.name}" (${trip.year}) and lock registrations?`,
      warningNote: warning,
      confirmLabel: 'Close Trip',
      variant: 'warning',
    });
  }

  private promptDeleteTrip(trip: TripSummary): void {
    this.pendingConfirm.set({
      type: 'delete',
      trip,
      title: 'Delete Draft Trip',
      message: `Permanently delete draft trip "${trip.name}" (${trip.year})?`,
      confirmLabel: 'Delete',
      variant: 'danger',
    });
  }

  protected executeConfirm(): void {
    const pending = this.pendingConfirm();
    if (!pending) {
      return;
    }

    this.confirmBusy.set(true);
    const obs$ =
      pending.type === 'open'
        ? this.tripsService.openTrip(pending.trip.id)
        : pending.type === 'close'
          ? this.tripsService.closeTrip(pending.trip.id)
          : this.tripsService.deleteTrip(pending.trip.id);

    (obs$ as any).subscribe({
      next: () => {
        this.confirmBusy.set(false);
        this.pendingConfirm.set(null);
        const label =
          pending.type === 'open'
            ? 'Trip opened for registration.'
            : pending.type === 'close'
              ? 'Trip closed and locked.'
              : 'Draft trip deleted.';
        this.notifications.showSuccess(label);
        this.loadTrips();
      },
      error: (err: Error) => {
        this.confirmBusy.set(false);
        this.pendingConfirm.set(null);
        this.notifications.showError(err.message || 'Operation failed.');
      },
    });
  }
}
