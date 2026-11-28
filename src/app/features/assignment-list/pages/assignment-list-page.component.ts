import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SearchableSelectComponent, SelectOption } from '../../../shared/components/searchable-select/searchable-select.component';
import { SearchInputComponent } from '../../../shared/components/search-input/search-input.component';
import { DataTableComponent } from '../../../shared/components/data-table/data-table.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { ActionDropdownComponent } from '../../../shared/components/action-dropdown/action-dropdown.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { CompanionViewModalComponent } from '../components/companion-view-modal/companion-view-modal.component';
import { TableActionItem, TableColumn } from '../../../shared/models/table-column.model';
import { HasPermissionDirective } from '../../../shared/directives/has-permission.directive';
import { AssignmentListService } from '../services/assignment-list.service';
import { PermissionService } from '../../../core/auth/permission.service';
import { PERMISSIONS } from '../../../core/auth/permission.constants';
import { APP_POLICY_CONFIG } from '../../../core/config/api.config';
import { MemberAssignmentView } from '../../../core/data/atms-domain.models';
import { AssignmentListQueryRequest, EMPTY_ASSIGNMENT_LIST_FILTERS } from '../models/assignment-list.models';
import { formatDate } from '../../../shared/utils/date.util';

@Component({
  selector: 'app-assignment-list-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    PageHeaderComponent,
    SearchableSelectComponent,
    SearchInputComponent,
    DataTableComponent,
    StatusBadgeComponent,
    ActionDropdownComponent,
    ConfirmDialogComponent,
    CompanionViewModalComponent,
    HasPermissionDirective,
  ],
  template: `
    <app-page-header title="Assignment List" subtitle="Search registered primary members and companions by Trip Year and Trip Department.">
      <button
        type="button"
        class="btn btn-sm btn-outline-secondary"
        [disabled]="!hasCreatePermission()"
        *hasPermission="PERMISSIONS.MEMBER_ASSIGNMENT_CREATE"
        (click)="openMemberAssignment()"
      >
        <i class="bi bi-person-plus me-1" aria-hidden="true"></i>
        Register Member
      </button>
    </app-page-header>

    <!-- Filter Panel -->
    <section class="atms-card p-3 mb-4">
      <div class="row g-3 align-items-end">
        <div class="col-12 col-md-4">
          <label class="form-label d-block small fw-medium">Trip Year <span class="text-muted">*</span></label>
          <app-searchable-select
            [options]="tripOptions()"
            [value]="filters().tripId"
            (valueChange)="onTripChange($event)"
            placeholder="Select Trip Year..."
            [disabled]="loadingTrips()"
            ariaLabel="Trip Year"
          />
        </div>

        <div class="col-12 col-md-4">
          <label class="form-label d-block small fw-medium">Trip Department</label>
          <app-searchable-select
            [options]="departmentOptions()"
            [value]="filters().departmentId"
            (valueChange)="onDepartmentChange($event)"
            placeholder="Select Department..."
            [disabled]="!filters().tripId || loadingDepartments()"
            [loading]="loadingDepartments()"
            emptyText="No departments for selected trip"
            ariaLabel="Trip Department"
          />
        </div>

        <div class="col-12 col-md-4">
          <label class="form-label d-block small fw-medium">Search</label>
          <app-search-input
            [(value)]="searchValue"
            placeholder="Search member, coordinator, employee ID..."
            (submitted)="search()"
            ariaLabel="Search assignments"
          />
        </div>
      </div>
      <div class="row g-3 mt-3">
        <div class="col-12">
          <button type="button" class="btn btn-sm btn-primary" (click)="search()">
            <i class="bi bi-search me-1" aria-hidden="true"></i>
            Search
          </button>
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary ms-2"
            (click)="resetFilters()"
          >
            Reset
          </button>
        </div>
      </div>
    </section>

    <!-- Assignments Table -->
    <div class="atms-card">
      <app-data-table
        [columns]="columns"
        [rows]="pagedRows()"
        [actions]="rowActions"
        [totalCount]="totalCount()"
        [page]="page()"
        [pageSize]="pageSize()"
        [sortBy]="sortBy()"
        [sortDirection]="sortDirection()"
        [loading]="loading()"
        [error]="error()"
        [emptyTitle]="'No assignments found'"
        [emptyMessage]="'Adjust your filters or register a new member assignment.'"
        [showPagination]="true"
        (sortChange)="onSortChange($event)"
        (pageChange)="onPageChange($event)"
        (retry)="load()"
      >
        <ng-template tableCell key="member" let-row>
          <div class="fw-medium text-dark">{{ row.memberName }}</div>
          <div class="text-muted small ltr-value">{{ row.employeeId ?? 'External Member' }}</div>
        </ng-template>
        <ng-template tableCell key="department" let-row>
          <span>{{ row.departmentName }}</span>
          <span class="badge text-bg-light border ms-1">{{ row.departmentCode }}</span>
        </ng-template>
        <ng-template tableCell key="coordinator" let-row>
          <span>{{ row.coordinatorName }}</span>
        </ng-template>
        <ng-template tableCell key="companions" let-row>
          <span class="ltr-value fw-medium">{{ row.companionCount }}</span>
        </ng-template>
        <ng-template tableCell key="document" let-row>
          @if (row.documentStatus === 'Available') {
            <span class="badge text-bg-success border text-dark"><i class="bi bi-file-earmark-pdf me-1" aria-hidden="true"></i>Attached</span>
          } @else {
            <span class="badge text-bg-light border text-muted">Missing</span>
          }
        </ng-template>
        <ng-template tableCell key="registered" let-row>
          <span class="ltr-value">{{ formatDate(row.registrationDate) }}</span>
        </ng-template>
      </app-data-table>
    </div>

    <!-- Withdraw Confirmation -->
    <app-confirm-dialog
      [open]="withdrawConfirmOpen()"
      [title]="'Withdraw Assignment'"
      [message]="withdrawMessage()"
      [confirmLabel]="'Withdraw'"
      [variant]="'danger'"
      [loading]="withdrawing()"
      (confirmed)="onConfirmWithdraw()"
      (cancelled)="withdrawConfirmOpen.set(false)"
    />

    <!-- Companion Viewer Modal -->
    <app-companion-view-modal
      [open]="companionModalOpen()"
      [assignment]="companionTarget()"
      (closed)="companionModalOpen.set(false)"
    />
  `,
  styles: [],
})
export class AssignmentListPageComponent {
  readonly PERMISSIONS = PERMISSIONS;

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly assignmentService = inject(AssignmentListService);
  private readonly permissionService = inject(PermissionService);
  private readonly router = inject(Router);
  protected readonly policy = inject(APP_POLICY_CONFIG);

  // Filter state
  protected readonly filters = signal<{ tripId: string | null; departmentId: string | null; search: string }>(
    EMPTY_ASSIGNMENT_LIST_FILTERS,
  );
  protected readonly searchValue = signal<string>('');

  // Dropdown data
  protected readonly trips = signal<readonly { id: string; name: string; year: number }[]>([]);
  protected readonly departments = signal<readonly { id: string; name: string; code: string }[]>([]);
  protected readonly loadingTrips = signal<boolean>(false);
  protected readonly loadingDepartments = signal<boolean>(false);

  // Table state
  protected readonly rows = signal<readonly MemberAssignmentView[]>([]);
  protected readonly totalCount = signal<number>(0);
  protected readonly page = signal<number>(1);
  protected readonly pageSize = signal<number>(10);
  protected readonly sortBy = signal<string>('registrationDate');
  protected readonly sortDirection = signal<'asc' | 'desc'>('desc');
  protected readonly loading = signal<boolean>(false);
  protected readonly error = signal<string | null>(null);

  // Modal / action state
  protected readonly companionModalOpen = signal<boolean>(false);
  protected readonly companionTarget = signal<MemberAssignmentView | null>(null);
  protected readonly withdrawConfirmOpen = signal<boolean>(false);
  protected readonly withdrawTarget = signal<MemberAssignmentView | null>(null);
  protected readonly withdrawing = signal<boolean>(false);

  // Computed
  protected readonly tripOptions = computed<readonly SelectOption<string>[]>(() =>
    this.trips().map((t) => ({
      value: t.id,
      label: `${t.name} (${t.year})`,
      sublabelLtr: true,
    })),
  );

  protected readonly departmentOptions = computed<readonly SelectOption<string>[]>(() =>
    this.departments().map((d) => ({
      value: d.id,
      label: d.name,
      sublabel: `${d.code} · Department`,
      sublabelLtr: true,
    })),
  );

  protected readonly pagedRows = computed(() => this.rows());

  protected readonly hasCreatePermission = computed(() =>
    this.permissionService.hasPermission(PERMISSIONS.MEMBER_ASSIGNMENT_CREATE),
  );

  protected readonly withdrawMessage = computed(() => {
    const target = this.withdrawTarget();
    return target
      ? `Withdrawing ${target.memberName}'s registration will remove this assignment and refresh department capacity counts.`
      : '';
  });

  protected readonly rowActions: readonly TableActionItem<MemberAssignmentView>[] = [
    {
      id: 'view-companions',
      label: 'View Companions',
      icon: 'bi-people',
      variant: 'primary',
      requiredPermissions: [PERMISSIONS.COMPANION_VIEW],
      handler: (row: MemberAssignmentView) => {
        this.companionTarget.set(row);
        this.companionModalOpen.set(true);
      },
    },
    {
      id: 'edit',
      label: 'Edit Assignment',
      icon: 'bi-pencil',
      variant: 'default',
      requiredPermissions: [PERMISSIONS.MEMBER_ASSIGNMENT_UPDATE],
      isVisible: (row: MemberAssignmentView) =>
        row.tripStatus === 'Open' && row.tripDepartmentId ? true : false,
      handler: (row: MemberAssignmentView) => {
        this.router.navigate(['/member-assignment'], {
          queryParams: { edit: row.id },
        });
      },
    },
    {
      id: 'withdraw',
      label: 'Withdraw Assignment',
      icon: 'bi-trash',
      variant: 'danger',
      requiredPermissions: [PERMISSIONS.MEMBER_ASSIGNMENT_DELETE],
      isVisible: (row: MemberAssignmentView) =>
        this.policy.allowWithdrawAssignment &&
        row.tripStatus === 'Open',
      handler: (row: MemberAssignmentView) => {
        this.withdrawTarget.set(row);
        this.withdrawConfirmOpen.set(true);
      },
    },
  ];

  protected readonly columns: readonly TableColumn<MemberAssignmentView>[] = [
    { key: 'member', label: 'Primary Member', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'coordinator', label: 'Coordinator', sortable: true },
    { key: 'companions', label: 'Companions', type: 'number', align: 'center', width: '90px' },
    { key: 'document', label: 'Document', align: 'center', width: '130px' },
    { key: 'registered', label: 'Registered', type: 'date', align: 'center', width: '140px' },
  ];

  constructor() {
    this.loadTrips();
  }

  protected loadTrips(): void {
    this.loadingTrips.set(true);
    this.assignmentService.getTripsForDropdown().subscribe({
      next: (list) => {
        this.trips.set(list);
        this.loadingTrips.set(false);
      },
      error: () => {
        this.loadingTrips.set(false);
      },
    });
  }

  protected onTripChange(tripId: string | null): void {
    this.filters.update((f) => ({ ...f, tripId, departmentId: null }));
    this.page.set(1);
    if (tripId) {
      this.loadDepartments(tripId);
    } else {
      this.departments.set([]);
    }
  }

  protected loadDepartments(tripId: string): void {
    this.loadingDepartments.set(true);
    this.assignmentService.getDepartmentsForTrip(tripId).subscribe({
      next: (list) => {
        this.departments.set(
          list.map((d) => ({ id: d.id, name: d.departmentName, code: d.departmentCode })),
        );
        this.loadingDepartments.set(false);
      },
      error: () => {
        this.loadingDepartments.set(false);
      },
    });
  }

  protected onDepartmentChange(departmentId: string | null): void {
    this.filters.update((f) => ({ ...f, departmentId }));
    this.page.set(1);
  }

  protected search(): void {
    this.filters.update((f) => ({ ...f, search: this.searchValue() }));
    this.page.set(1);
    this.load();
  }

  protected resetFilters(): void {
    this.searchValue.set('');
    this.filters.set(EMPTY_ASSIGNMENT_LIST_FILTERS);
    this.departments.set([]);
    this.page.set(1);
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);

    const query: AssignmentListQueryRequest = {
      page: this.page(),
      pageSize: this.pageSize(),
      sortBy: this.sortBy(),
      sortDirection: this.sortDirection(),
      tripId: this.filters().tripId,
      departmentId: this.filters().departmentId,
      search: this.filters().search,
    };

    this.assignmentService.getAssignments(query).subscribe({
      next: (result) => {
        this.rows.set(result.items);
        this.totalCount.set(result.totalCount);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message || 'Failed to load assignments.');
        this.loading.set(false);
      },
    });
  }

  protected onSortChange({ sortBy, sortDirection }: { sortBy: string; sortDirection: 'asc' | 'desc' }): void {
    this.sortBy.set(sortBy);
    this.sortDirection.set(sortDirection);
    this.page.set(1);
    this.load();
  }

  protected onPageChange(nextPage: number): void {
    this.page.set(nextPage);
    this.load();
  }

  protected openMemberAssignment(): void {
    void this.router.navigate(['/member-assignment']);
  }

  protected onConfirmWithdraw(): void {
    const target = this.withdrawTarget();
    if (!target) {
      return;
    }
    this.withdrawing.set(true);
    // Mock withdrawal: mark assignment as Withdrawn. Real deletion is backend-owned.
    this.withdrawing.set(false);
    this.withdrawConfirmOpen.set(false);
    this.withdrawTarget.set(null);
    this.load();
  }

  protected formatDate = formatDate;
}
