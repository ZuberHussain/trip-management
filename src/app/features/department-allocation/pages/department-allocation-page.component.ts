import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { PERMISSIONS } from '../../../core/auth/permission.constants';
import { APP_POLICY_CONFIG } from '../../../core/config/api.config';
import { TripDepartmentSummary, TripSummary } from '../../../core/data/atms-domain.models';
import { calculateOccupiedCapacity } from '../../../core/data/capacity.utils';
import { CapacitySummaryComponent } from '../../../shared/components/capacity-summary/capacity-summary.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { DataTableComponent, TableCellDirective } from '../../../shared/components/data-table/data-table.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../../shared/components/error-state/error-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { ModalDialogComponent } from '../../../shared/components/modal-dialog/modal-dialog.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import {
  SearchableSelectComponent,
  SelectOption,
} from '../../../shared/components/searchable-select/searchable-select.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { TableActionItem, TableColumn } from '../../../shared/models/table-column.model';
import { NotificationService } from '../../../shared/services/notification.service';
import { CoordinatorAssignmentModalComponent } from '../components/coordinator-assignment-form/coordinator-assignment-modal.component';
import { TripAllocationOverviewDto } from '../models/department-allocation.models';
import { DepartmentAllocationService } from '../services/department-allocation.service';

@Component({
  selector: 'app-department-allocation-page',
  standalone: true,
  imports: [
    FormsModule,
    PageHeaderComponent,
    SearchableSelectComponent,
    StatusBadgeComponent,
    CapacitySummaryComponent,
    DataTableComponent,
    TableCellDirective,
    LoadingStateComponent,
    EmptyStateComponent,
    ErrorStateComponent,
    ModalDialogComponent,
    ConfirmDialogComponent,
    CoordinatorAssignmentModalComponent,
  ],
  template: `
    <app-page-header
      title="Department Allocation & Coordinator Assignment"
      subtitle="Select a Trip Year to inspect allocated department capacities and assign coordinators."
    />

    <!-- Filter Panel -->
    <div class="atms-card p-3 mb-4">
      <div class="row g-2 align-items-end">
        <div class="col-12 col-md-8 col-lg-6">
          <label class="form-label">Select Trip Year</label>
          <app-searchable-select
            [options]="tripOptions()"
            [value]="selectedTripId()"
            (valueChange)="selectedTripId.set($event)"
            placeholder="Choose a Trip Year..."
            ariaLabel="Select Trip Year"
          />
        </div>
        <div class="col-12 col-md-4 col-lg-2">
          <button
            type="button"
            class="btn btn-sm btn-primary w-100"
            [disabled]="!selectedTripId() || loading()"
            (click)="loadOverview()"
          >
            <i class="bi bi-search me-1" aria-hidden="true"></i>
            Search
          </button>
        </div>
      </div>
    </div>

    @if (loading()) {
      <app-loading-state message="Loading department allocations..." />
    } @else if (error()) {
      <app-error-state [message]="error()!" (retry)="loadOverview()" />
    } @else if (!overview()) {
      <div class="atms-card">
        <app-empty-state
          icon="bi-diagram-3"
          title="Select a Trip Year to Begin"
          message="Choose a Trip Year above and click Search to view department capacities and coordinator assignments."
        />
      </div>
    } @else if (overview(); as data) {
      <!-- Trip Summary & Capacity -->
      <div class="row g-3 mb-4">
        <div class="col-12 col-lg-5">
          <div class="atms-card p-3 h-100">
            <div class="d-flex align-items-start justify-content-between gap-2 mb-2">
              <div>
                <h2 class="h6 fw-semibold mb-1">{{ data.trip.name }}</h2>
                <div class="text-muted small">
                  Year: <span class="ltr-value fw-medium">{{ data.trip.year }}</span> &middot;
                  Departments: <span class="ltr-value fw-medium">{{ data.trip.departmentCount }}</span>
                </div>
              </div>
              <app-status-badge [status]="data.trip.status" />
            </div>
            @if (data.trip.description) {
              <p class="text-muted small mb-3">{{ data.trip.description }}</p>
            }
            <div class="row g-2 small">
              <div class="col-4">
                <div class="p-2 rounded border bg-light">
                  <div class="atms-muted-label">Total Cap.</div>
                  <div class="fw-semibold ltr-value">{{ data.trip.totalCapacity }}</div>
                </div>
              </div>
              <div class="col-4">
                <div class="p-2 rounded border bg-light">
                  <div class="atms-muted-label">Allocated</div>
                  <div class="fw-semibold ltr-value">{{ data.trip.allocatedCapacity }}</div>
                </div>
              </div>
              <div class="col-4">
                <div class="p-2 rounded border bg-light">
                  <div class="atms-muted-label">Unallocated</div>
                  <div class="fw-semibold text-primary ltr-value">{{ data.trip.unallocatedCapacity }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-12 col-lg-7">
          <app-capacity-summary
            title="Trip Registration & Allocation Occupancy"
            [allocated]="data.trip.allocatedCapacity"
            [primaryCount]="data.trip.primaryMemberCount"
            [companionCount]="data.trip.companionCount"
            [countCompanionsInCapacity]="policy.capacityPolicy === 'totalTravelers'"
          />
        </div>
      </div>

      <!-- Department Allocation Table -->
      <app-data-table
        [columns]="columns"
        [rows]="data.departments"
        [actions]="rowActions"
        [totalCount]="data.departments.length"
        [showPagination]="false"
        emptyTitle="No departments allocated"
        emptyMessage="Add department allocations from the Trips page."
      >
        <ng-template tableCell="departmentName" let-row>
          <div class="fw-medium">{{ row.departmentName }}</div>
          <div class="text-muted ltr-value" style="font-size: 0.75rem;">{{ row.departmentCode }}</div>
        </ng-template>

        <ng-template tableCell="coordinator" let-row>
          @if (row.coordinatorName) {
            <div class="fw-medium">{{ row.coordinatorName }}</div>
            <div class="text-muted ltr-value" style="font-size: 0.75rem;">{{ row.coordinatorEmployeeId }}</div>
          } @else {
            <span class="badge text-bg-warning">Unassigned</span>
          }
        </ng-template>

        <ng-template tableCell="registered" let-row>
          <span class="fw-semibold ltr-value">{{ row.totalTravelers }}</span>
          <span class="text-muted small ms-1 ltr-value">
            ({{ row.primaryMemberCount }}P + {{ row.companionCount }}C)
          </span>
        </ng-template>
      </app-data-table>
    }

    <!-- Assign / Change Coordinator Modal -->
    <app-coordinator-assignment-modal
      [open]="coordModalOpen()"
      [tripDepartment]="selectedDeptForCoord()"
      (closed)="coordModalOpen.set(false)"
      (saved)="onCoordSaved()"
    />

    <!-- Edit Allocation Capacity Modal -->
    <app-modal-dialog
      [open]="editAllocOpen()"
      title="Update Department Allocation"
      size="sm"
      [disableClose]="editBusy()"
      (closed)="editAllocOpen.set(false)"
    >
      @if (selectedDeptForEdit(); as td) {
        <div class="small text-muted mb-3">
          Department: <strong class="text-dark">{{ td.departmentName }}</strong>
        </div>
        @if (editError()) {
          <div class="alert alert-danger py-2 small" role="alert">{{ editError() }}</div>
        }
        <div class="mb-3">
          <label for="editAllocCap" class="form-label">Allocated Capacity</label>
          <input
            id="editAllocCap"
            type="number"
            class="form-control ltr-value"
            [(ngModel)]="editCapacityValue"
            [min]="minEditCapacity(td)"
          />
          <div class="form-text">
            Minimum occupied: <span class="ltr-value">{{ minEditCapacity(td) }}</span> &middot;
            Max available: <span class="ltr-value">{{ maxEditCapacity(td) }}</span>
          </div>
        </div>
        <div>
          <label for="editAllocDesc" class="form-label">Notes (optional)</label>
          <textarea id="editAllocDesc" rows="2" class="form-control" [(ngModel)]="editDescValue"></textarea>
        </div>
      }
      <ng-container modal-footer>
        <button type="button" class="btn btn-sm btn-outline-secondary" [disabled]="editBusy()" (click)="editAllocOpen.set(false)">
          Cancel
        </button>
        <button type="button" class="btn btn-sm btn-primary" [disabled]="editBusy()" (click)="saveAllocationEdit()">
          Save Allocation
        </button>
      </ng-container>
    </app-modal-dialog>

    <!-- Confirm Complete / Delete -->
    @if (pendingAction(); as act) {
      <app-confirm-dialog
        [open]="true"
        [title]="act.title"
        [message]="act.message"
        [warningNote]="act.warningNote"
        [confirmLabel]="act.confirmLabel"
        [variant]="act.variant"
        [loading]="actionBusy()"
        (confirmed)="executePendingAction()"
        (cancelled)="pendingAction.set(null)"
      />
    }
  `,
})
export class DepartmentAllocationPageComponent implements OnInit {
  private readonly allocationService = inject(DepartmentAllocationService);
  private readonly notifications = inject(NotificationService);
  private readonly route = inject(ActivatedRoute);
  protected readonly policy = inject(APP_POLICY_CONFIG);

  private readonly selectableTrips = signal<readonly TripSummary[]>([]);
  protected readonly selectedTripId = signal<string | null>(null);
  protected readonly loading = signal<boolean>(false);
  protected readonly error = signal<string | null>(null);
  protected readonly overview = signal<TripAllocationOverviewDto | null>(null);

  protected readonly coordModalOpen = signal<boolean>(false);
  protected readonly selectedDeptForCoord = signal<TripDepartmentSummary | null>(null);

  protected readonly editAllocOpen = signal<boolean>(false);
  protected readonly selectedDeptForEdit = signal<TripDepartmentSummary | null>(null);
  protected editCapacityValue = 0;
  protected editDescValue = '';
  protected readonly editBusy = signal<boolean>(false);
  protected readonly editError = signal<string | null>(null);

  protected readonly pendingAction = signal<{
    type: 'complete' | 'delete';
    td: TripDepartmentSummary;
    title: string;
    message: string;
    warningNote?: string;
    confirmLabel: string;
    variant: 'success' | 'danger';
  } | null>(null);
  protected readonly actionBusy = signal<boolean>(false);

  protected readonly tripOptions = computed<readonly SelectOption<string>[]>(() =>
    this.selectableTrips().map((t) => ({
      value: t.id,
      label: `${t.name} (${t.year})`,
      sublabel: `${t.status} · Allocated ${t.allocatedCapacity}/${t.totalCapacity}`,
    })),
  );

  protected readonly columns: readonly TableColumn<TripDepartmentSummary>[] = [
    { key: 'departmentName', label: 'Department', type: 'custom' },
    { key: 'allocatedCapacity', label: 'Allocated', type: 'number' },
    { key: 'coordinator', label: 'Coordinator', type: 'custom' },
    { key: 'registered', label: 'Registered (P+C)', type: 'custom' },
    { key: 'remainingCapacity', label: 'Remaining', type: 'number' },
    { key: 'status', label: 'Status', type: 'status' },
  ];

  protected readonly rowActions: readonly TableActionItem<TripDepartmentSummary>[] = [
    {
      id: 'assign-coordinator',
      label: 'Assign Coordinator',
      icon: 'bi-person-badge',
      requiredPermissions: [PERMISSIONS.TRIP_DEPARTMENT_ASSIGN_COORDINATOR],
      isVisible: (row) => row.tripStatus !== 'Closed',
      handler: (row) => {
        this.selectedDeptForCoord.set(row);
        this.coordModalOpen.set(true);
      },
    },
    {
      id: 'edit-allocation',
      label: 'Update Capacity',
      icon: 'bi-sliders',
      requiredPermissions: [PERMISSIONS.TRIP_DEPARTMENT_UPDATE],
      isVisible: (row) => row.tripStatus !== 'Closed',
      handler: (row) => {
        this.selectedDeptForEdit.set(row);
        this.editCapacityValue = row.allocatedCapacity;
        this.editDescValue = row.description ?? '';
        this.editError.set(null);
        this.editAllocOpen.set(true);
      },
    },
    {
      id: 'complete-dept',
      label: 'Mark Completed',
      icon: 'bi-check2-circle',
      variant: 'success',
      requiredPermissions: [PERMISSIONS.MEMBER_ASSIGNMENT_COMPLETE_DEPARTMENT],
      isVisible: (row) => row.tripStatus === 'Open' && row.status !== 'Completed',
      handler: (row) => {
        this.pendingAction.set({
          type: 'complete',
          td: row,
          title: 'Mark Department Completed',
          message: `Mark ${row.departmentName} registration as Completed for ${row.tripName}?`,
          warningNote:
            row.remainingCapacity > 0
              ? `${row.remainingCapacity} capacity slot(s) are still unused.`
              : undefined,
          confirmLabel: 'Mark Completed',
          variant: 'success',
        });
      },
    },
    {
      id: 'delete-dept',
      label: 'Remove Allocation',
      icon: 'bi-trash',
      variant: 'danger',
      requiredPermissions: [PERMISSIONS.TRIP_DEPARTMENT_DELETE],
      isVisible: (row) => row.tripStatus === 'Draft' && row.primaryMemberCount === 0,
      handler: (row) => {
        this.pendingAction.set({
          type: 'delete',
          td: row,
          title: 'Remove Department Allocation',
          message: `Remove ${row.departmentName} allocation from ${row.tripName}?`,
          confirmLabel: 'Remove',
          variant: 'danger',
        });
      },
    },
  ];

  ngOnInit(): void {
    this.allocationService.getSelectableTrips().subscribe((trips) => {
      this.selectableTrips.set(trips);
      const paramTripId = this.route.snapshot.queryParamMap.get('tripId');
      if (paramTripId && trips.some((t) => t.id === paramTripId)) {
        this.selectedTripId.set(paramTripId);
        this.loadOverview();
      }
    });
  }

  protected loadOverview(): void {
    const tripId = this.selectedTripId();
    if (!tripId) {
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.allocationService.getTripAllocationOverview(tripId).subscribe({
      next: (data) => {
        this.overview.set(data);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message || 'Failed to load trip allocation overview.');
        this.loading.set(false);
      },
    });
  }

  protected onCoordSaved(): void {
    this.coordModalOpen.set(false);
    this.loadOverview();
  }

  protected minEditCapacity(td: TripDepartmentSummary): number {
    return Math.max(
      1,
      calculateOccupiedCapacity(td.primaryMemberCount, td.companionCount, this.policy.capacityPolicy),
    );
  }

  protected maxEditCapacity(td: TripDepartmentSummary): number {
    const trip = this.overview()?.trip;
    return (trip?.unallocatedCapacity ?? 0) + td.allocatedCapacity;
  }

  protected saveAllocationEdit(): void {
    const td = this.selectedDeptForEdit();
    if (!td) {
      return;
    }

    this.editBusy.set(true);
    this.editError.set(null);

    this.allocationService
      .updateAllocation({
        tripDepartmentId: td.id,
        allocatedCapacity: Number(this.editCapacityValue),
        description: this.editDescValue,
      })
      .subscribe({
        next: () => {
          this.editBusy.set(false);
          this.editAllocOpen.set(false);
          this.notifications.showSuccess('Department capacity updated.');
          this.loadOverview();
        },
        error: (err: Error) => {
          this.editBusy.set(false);
          this.editError.set(err.message || 'Failed to update allocation.');
        },
      });
  }

  protected executePendingAction(): void {
    const act = this.pendingAction();
    if (!act) {
      return;
    }

    this.actionBusy.set(true);
    const obs$ =
      act.type === 'complete'
        ? this.allocationService.completeDepartment(act.td.id)
        : this.allocationService.deleteTripDepartment(act.td.id);

    (obs$ as any).subscribe({
      next: () => {
        this.actionBusy.set(false);
        this.pendingAction.set(null);
        this.notifications.showSuccess(
          act.type === 'complete'
            ? 'Department marked Completed.'
            : 'Department allocation removed.',
        );
        this.loadOverview();
      },
      error: (err: Error) => {
        this.actionBusy.set(false);
        this.pendingAction.set(null);
        this.notifications.showError(err.message || 'Operation failed.');
      },
    });
  }
}
