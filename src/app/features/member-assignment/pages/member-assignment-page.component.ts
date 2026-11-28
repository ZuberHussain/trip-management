import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth.service';
import { PERMISSIONS } from '../../../core/auth/permission.constants';
import { PermissionService } from '../../../core/auth/permission.service';
import { APP_POLICY_CONFIG } from '../../../core/config/api.config';
import { SystemUser, TripDepartmentSummary } from '../../../core/data/atms-domain.models';
import { calculateRequestedSeats } from '../../../core/data/capacity.utils';
import { CapacitySummaryComponent } from '../../../shared/components/capacity-summary/capacity-summary.component';
import {
  DocumentUploadComponent,
  UploadedDocumentMeta,
} from '../../../shared/components/document-upload/document-upload.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingStateComponent } from '../../../shared/components/loading-state/loading-state.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import {
  SearchableSelectComponent,
  SelectOption,
} from '../../../shared/components/searchable-select/searchable-select.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { NotificationService } from '../../../shared/services/notification.service';
import { CompanionFormModalComponent } from '../components/companion-form/companion-form-modal.component';
import { CompanionListComponent } from '../components/companion-list/companion-list.component';
import { CompanionDraft } from '../models/member-assignment.models';
import { MemberAssignmentService } from '../services/member-assignment.service';

@Component({
  selector: 'app-member-assignment-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    PageHeaderComponent,
    SearchableSelectComponent,
    StatusBadgeComponent,
    CapacitySummaryComponent,
    DocumentUploadComponent,
    LoadingStateComponent,
    EmptyStateComponent,
    CompanionListComponent,
    CompanionFormModalComponent,
  ],
  template: `
    <app-page-header
      title="Member Assignment"
      subtitle="Select coordinator context, choose an assigned Open Trip Department, and register a primary member with companions and supporting PDF."
    />

    <!-- Step 1: Coordinator & Trip Department Context -->
    <section class="atms-card p-3 mb-4" aria-label="Coordinator and department selection">
      <div class="row g-3 align-items-end">
        <div class="col-12 col-md-5">
          <label class="form-label">Coordinator Context <span class="text-danger">*</span></label>
          <app-searchable-select
            [options]="coordinatorOptions()"
            [value]="selectedCoordinatorId()"
            (valueChange)="onCoordinatorChange($event)"
            placeholder="Search and select coordinator..."
            ariaLabel="Coordinator"
          />
        </div>

        <div class="col-12 col-md-7">
          <label class="form-label">
            Assigned Trip Department <span class="text-danger">*</span>
            @if (eligibleDepartments().length > 1) {
              <span class="text-primary small ms-1">(Multiple departments — please select target)</span>
            }
          </label>
          <app-searchable-select
            [options]="departmentOptions()"
            [value]="selectedTripDepartmentId()"
            [disabled]="!selectedCoordinatorId() || loadingDepartments()"
            [loading]="loadingDepartments()"
            (valueChange)="selectedTripDepartmentId.set($event)"
            placeholder="Select eligible Trip Department..."
            emptyText="No Trip Departments assigned to this coordinator"
            ariaLabel="Assigned Trip Department"
          />
        </div>
      </div>
    </section>

    @if (loadingDepartments()) {
      <app-loading-state message="Loading coordinator's Trip Departments..." />
    } @else if (!selectedCoordinatorId()) {
      <div class="atms-card">
        <app-empty-state
          icon="bi-person-badge"
          title="Select a Coordinator"
          message="Choose a coordinator above to load their assigned Trip Departments."
        />
      </div>
    } @else if (!selectedDepartment()) {
      <div class="atms-card">
        <app-empty-state
          icon="bi-diagram-3"
          title="Select a Target Trip Department"
          message="Choose one of the coordinator's Trip Departments above to view capacity and open the registration form."
        />
      </div>
    } @else if (selectedDepartment(); as dept) {
      <!-- Full-Width Trip Department Summary Card -->
      <section class="mb-4" aria-label="Selected Trip Department summary">
        <div class="atms-card p-3 mb-3">
          <div class="d-flex flex-wrap align-items-start justify-content-between gap-2">
            <div>
              <div class="d-flex flex-wrap align-items-center gap-2">
                <h2 class="h6 fw-semibold mb-0">
                  {{ dept.tripName }} (<span class="ltr-value">{{ dept.tripYear }}</span>)
                </h2>
                <app-status-badge [status]="dept.tripStatus" />
              </div>
              <div class="text-muted small mt-1">
                Department: <strong class="text-dark">{{ dept.departmentName }}</strong>
                (<span class="ltr-value">{{ dept.departmentCode }}</span>) &middot;
                Department Status: <app-status-badge [status]="dept.status" /> &middot;
                Coordinator: <strong class="text-dark">{{ dept.coordinatorName }}</strong>
              </div>
            </div>
          </div>

          @if (dept.tripStatus !== 'Open') {
            <div class="alert alert-warning py-2 px-3 small mt-3 mb-0">
              <i class="bi bi-lock me-1" aria-hidden="true"></i>
              Registration is disabled because this Trip Year is currently <strong>{{ dept.tripStatus }}</strong>.
            </div>
          } @else if (dept.status === 'Completed') {
            <div class="alert alert-info py-2 px-3 small mt-3 mb-0">
              <i class="bi bi-check-circle me-1" aria-hidden="true"></i>
              This Trip Department is marked <strong>Completed</strong>. New registrations are locked.
            </div>
          }
        </div>

        <app-capacity-summary
          title="Department Capacity & Occupancy"
          [allocated]="dept.allocatedCapacity"
          [primaryCount]="dept.primaryMemberCount"
          [companionCount]="dept.companionCount"
          [countCompanionsInCapacity]="policy.capacityPolicy === 'totalTravelers'"
        />
      </section>

      <!-- Registration Workflow Form -->
      <form [formGroup]="form" (ngSubmit)="submitAssignment()" novalidate>
        @if (submitError()) {
          <div class="alert alert-danger py-2 small mb-3" role="alert">
            <i class="bi bi-exclamation-octagon-fill me-1" aria-hidden="true"></i>
            {{ submitError() }}
          </div>
        }

        <div class="row g-4">
          <!-- Primary Member Section -->
          <div class="col-12 col-lg-7">
            <div class="atms-card p-4 h-100">
              <h3 class="atms-section-title mb-3">1. Primary Member Details</h3>

              @if (policy.allowExternalMembers) {
                <div class="mb-3">
                  <label class="form-label d-block">Member Source</label>
                  <div class="btn-group btn-group-sm" role="group" aria-label="Member source">
                    <input
                      type="radio"
                      class="btn-check"
                      id="srcSystem"
                      value="system"
                      formControlName="memberType"
                      (change)="onMemberTypeChange('system')"
                    />
                    <label class="btn btn-outline-primary" for="srcSystem">System User</label>

                    <input
                      type="radio"
                      class="btn-check"
                      id="srcExternal"
                      value="external"
                      formControlName="memberType"
                      (change)="onMemberTypeChange('external')"
                    />
                    <label class="btn btn-outline-primary" for="srcExternal">External Member</label>
                  </div>
                </div>
              }

              @if (form.controls.memberType.value === 'system') {
                <div class="mb-3">
                  <label class="form-label">Select System Member <span class="text-danger">*</span></label>
                  <app-searchable-select
                    formControlName="memberUserId"
                    [options]="memberOptions()"
                    (valueChange)="onSystemMemberSelected($event)"
                    placeholder="Search employee by name, ID, or email..."
                    [invalid]="isControlInvalid('memberUserId')"
                  />
                  @if (isControlInvalid('memberUserId')) {
                    <div class="text-danger small mt-1">Selecting a system member is required.</div>
                  }
                </div>
              }

              <div class="row g-3">
                <div class="col-md-7">
                  <label for="memberName" class="form-label">
                    Full Name <span class="text-danger">*</span>
                  </label>
                  <input
                    id="memberName"
                    type="text"
                    class="form-control"
                    formControlName="memberName"
                    [readonly]="form.controls.memberType.value === 'system'"
                    [class.is-invalid]="isControlInvalid('memberName')"
                  />
                  @if (isControlInvalid('memberName')) {
                    <div class="invalid-feedback">Full name is required.</div>
                  }
                </div>

                <div class="col-md-5">
                  <label for="memberEmpId" class="form-label">Employee / Ref ID</label>
                  <input
                    id="memberEmpId"
                    type="text"
                    class="form-control ltr-value"
                    formControlName="employeeId"
                    [readonly]="form.controls.memberType.value === 'system'"
                  />
                </div>

                <div class="col-md-6">
                  <label for="memberEmail" class="form-label">Email</label>
                  <input
                    id="memberEmail"
                    type="email"
                    class="form-control ltr-value"
                    formControlName="email"
                    [readonly]="form.controls.memberType.value === 'system'"
                  />
                </div>

                <div class="col-md-6">
                  <label for="memberPhone" class="form-label">Phone</label>
                  <input
                    id="memberPhone"
                    type="tel"
                    class="form-control ltr-value"
                    formControlName="phone"
                    [readonly]="form.controls.memberType.value === 'system'"
                  />
                </div>

                <div class="col-12">
                  <label for="memberNotes" class="form-label">Registration Notes (optional)</label>
                  <textarea
                    id="memberNotes"
                    rows="2"
                    class="form-control"
                    formControlName="notes"
                    placeholder="Optional notes..."
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- Document & Summary Section -->
          <div class="col-12 col-lg-5">
            <div class="atms-card p-4 h-100 d-flex flex-column justify-content-between gap-3">
              <div>
                <h3 class="atms-section-title mb-3">2. Supporting Document</h3>

                @if (canUploadDocument()) {
                  <app-document-upload
                    [required]="policy.requireDocumentOnAssignment"
                    [value]="uploadedDocument()"
                    [acceptedMimeTypes]="policy.allowedDocumentMimeTypes"
                    [acceptedExtensions]="policy.allowedDocumentExtensions"
                    [maxSizeBytes]="policy.maxDocumentSizeBytes"
                    [disabled]="!canSubmitRegistration()"
                    (fileChange)="uploadedDocument.set($event)"
                  />
                } @else {
                  <div class="alert alert-light border small mb-0">
                    Your role does not include <span class="ltr-value">AssignmentDocument.Upload</span>.
                  </div>
                }
              </div>

              <!-- Capacity Impact Preview -->
              <div class="p-3 rounded border bg-light small">
                <div class="fw-semibold text-dark mb-2">Registration Summary</div>
                <div class="d-flex justify-content-between mb-1">
                  <span class="text-muted">Primary Member:</span>
                  <span class="ltr-value fw-medium">1</span>
                </div>
                <div class="d-flex justify-content-between mb-1">
                  <span class="text-muted">Companions:</span>
                  <span class="ltr-value fw-medium">{{ companions().length }}</span>
                </div>
                <div class="d-flex justify-content-between mb-1">
                  <span class="text-muted">Capacity Slots Needed:</span>
                  <span
                    class="ltr-value fw-semibold"
                    [class.text-danger]="requestedSeats() > dept.remainingCapacity"
                  >
                    {{ requestedSeats() }}
                  </span>
                </div>
                <div class="d-flex justify-content-between">
                  <span class="text-muted">Department Remaining:</span>
                  <span class="ltr-value fw-semibold">{{ dept.remainingCapacity }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Companions Section -->
          <div class="col-12">
            <div class="atms-card p-4">
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <div>
                  <h3 class="atms-section-title mb-0">3. Companions</h3>
                  <p class="atms-muted-label mb-0">
                    Maximum {{ policy.maxCompanionsPerAssignment }} companions per primary member.
                  </p>
                </div>

                <div class="btn-group btn-group-sm" role="group" aria-label="Companion choice">
                  <input
                    type="radio"
                    class="btn-check"
                    id="noCompanions"
                    value="without"
                    formControlName="companionMode"
                    (change)="onCompanionModeChange('without')"
                  />
                  <label class="btn btn-outline-secondary" for="noCompanions">Without Companions</label>

                  @if (canCreateCompanion()) {
                    <input
                      type="radio"
                      class="btn-check"
                      id="withCompanions"
                      value="with"
                      formControlName="companionMode"
                      (change)="onCompanionModeChange('with')"
                    />
                    <label class="btn btn-outline-primary" for="withCompanions">With Companions</label>
                  }
                </div>
              </div>

              @if (form.controls.companionMode.value === 'with') {
                <div class="d-flex align-items-center justify-content-between mb-3">
                  <span class="small text-muted">
                    Added: <strong class="ltr-value">{{ companions().length }} / {{ policy.maxCompanionsPerAssignment }}</strong>
                  </span>
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-primary"
                    [disabled]="companions().length >= policy.maxCompanionsPerAssignment || !canSubmitRegistration()"
                    (click)="openAddCompanion()"
                  >
                    <i class="bi bi-plus-lg me-1" aria-hidden="true"></i>
                    Add Companion
                  </button>
                </div>

                <app-companion-list
                  [companions]="companions()"
                  [maxCompanions]="policy.maxCompanionsPerAssignment"
                  [readonly]="!canSubmitRegistration()"
                  (edit)="openEditCompanion($event)"
                  (remove)="removeCompanion($event)"
                />
              } @else {
                <div class="text-muted small">
                  Registering primary member only (0 companions).
                </div>
              }
            </div>
          </div>

          <!-- Submit Footer -->
          <div class="col-12 d-flex justify-content-end gap-2">
            <button
              type="button"
              class="btn btn-outline-secondary"
              [disabled]="saving()"
              (click)="resetMemberForm()"
            >
              Reset Form
            </button>
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="saving() || !canSubmitRegistration()"
            >
              @if (saving()) {
                <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
              }
              Save Member Assignment
            </button>
          </div>
        </div>
      </form>
    }

    <app-companion-form-modal
      [open]="companionModalOpen()"
      [companion]="editingCompanion()"
      (closed)="companionModalOpen.set(false)"
      (saved)="onCompanionSaved($event)"
    />
  `,
})
export class MemberAssignmentPageComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly assignmentService = inject(MemberAssignmentService);
  private readonly authService = inject(AuthService);
  private readonly permissionService = inject(PermissionService);
  private readonly notifications = inject(NotificationService);
  protected readonly policy = inject(APP_POLICY_CONFIG);

  private readonly coordinators = signal<readonly SystemUser[]>([]);
  private readonly systemMembers = signal<readonly SystemUser[]>([]);

  protected readonly selectedCoordinatorId = signal<string | null>(null);
  protected readonly eligibleDepartments = signal<readonly TripDepartmentSummary[]>([]);
  protected readonly selectedTripDepartmentId = signal<string | null>(null);
  protected readonly loadingDepartments = signal<boolean>(false);

  protected readonly companions = signal<readonly CompanionDraft[]>([]);
  protected readonly uploadedDocument = signal<UploadedDocumentMeta | null>(null);
  protected readonly companionModalOpen = signal<boolean>(false);
  protected readonly editingCompanion = signal<CompanionDraft | null>(null);

  protected readonly saving = signal<boolean>(false);
  protected readonly submitError = signal<string | null>(null);

  protected readonly canCreateCompanion = computed(() =>
    this.permissionService.hasPermission(PERMISSIONS.COMPANION_CREATE),
  );
  protected readonly canUploadDocument = computed(() =>
    this.permissionService.hasPermission(PERMISSIONS.ASSIGNMENT_DOCUMENT_UPLOAD),
  );

  protected readonly coordinatorOptions = computed<readonly SelectOption<string>[]>(() =>
    this.coordinators().map((u) => ({
      value: u.id,
      label: u.displayName,
      sublabel: `${u.employeeId} · ${u.email}`,
      sublabelLtr: true,
    })),
  );

  protected readonly departmentOptions = computed<readonly SelectOption<string>[]>(() =>
    this.eligibleDepartments().map((td) => ({
      value: td.id,
      label: `${td.tripName} (${td.tripYear}) — ${td.departmentName}`,
      sublabel: `Trip: ${td.tripStatus} · Dept: ${td.status} · Remaining: ${td.remainingCapacity}`,
    })),
  );

  protected readonly memberOptions = computed<readonly SelectOption<string>[]>(() =>
    this.systemMembers().map((u) => ({
      value: u.id,
      label: u.displayName,
      sublabel: `${u.employeeId} · ${u.email}`,
      sublabelLtr: true,
    })),
  );

  protected readonly selectedDepartment = computed(
    () =>
      this.eligibleDepartments().find((td) => td.id === this.selectedTripDepartmentId()) ?? null,
  );

  protected readonly requestedSeats = computed(() => {
    const companionCount =
      this.form.controls.companionMode.value === 'with' ? this.companions().length : 0;
    return calculateRequestedSeats(companionCount, this.policy.capacityPolicy);
  });

  protected readonly canSubmitRegistration = computed(() => {
    const dept = this.selectedDepartment();
    if (!dept) {
      return false;
    }
    return (
      dept.tripStatus === 'Open' &&
      dept.status !== 'Completed' &&
      this.permissionService.hasPermission(PERMISSIONS.MEMBER_ASSIGNMENT_CREATE)
    );
  });

  protected readonly form = this.fb.group({
    memberType: ['system' as 'system' | 'external'],
    memberUserId: this.fb.control<string | null>(null, [Validators.required]),
    memberName: ['', [Validators.required, Validators.minLength(2)]],
    employeeId: [''],
    email: [''],
    phone: [''],
    notes: [''],
    companionMode: ['without' as 'without' | 'with'],
  });

  ngOnInit(): void {
    this.assignmentService.getCoordinators().subscribe((list) => {
      this.coordinators.set(list);
      const currentUserId = this.authService.currentUser()?.id;
      if (currentUserId && list.some((u) => u.id === currentUserId)) {
        this.onCoordinatorChange(currentUserId);
      }
    });

    this.assignmentService.getSystemMembers().subscribe((list) => {
      this.systemMembers.set(list);
    });
  }

  protected onCoordinatorChange(coordinatorId: string | null): void {
    this.selectedCoordinatorId.set(coordinatorId);
    this.selectedTripDepartmentId.set(null);
    this.eligibleDepartments.set([]);
    this.submitError.set(null);

    if (!coordinatorId) {
      return;
    }

    this.loadingDepartments.set(true);
    this.assignmentService.getCoordinatorTripDepartments(coordinatorId).subscribe({
      next: (depts) => {
        this.eligibleDepartments.set(depts);
        // Only auto-select when exactly 1 eligible department exists (PRD rule: never silently pick when > 1)
        if (depts.length === 1) {
          this.selectedTripDepartmentId.set(depts[0].id);
        }
        this.loadingDepartments.set(false);
      },
      error: () => {
        this.loadingDepartments.set(false);
        this.notifications.showError('Failed to load coordinator departments.');
      },
    });
  }

  protected onMemberTypeChange(mode: 'system' | 'external'): void {
    if (mode === 'system') {
      this.form.controls.memberUserId.setValidators([Validators.required]);
    } else {
      this.form.controls.memberUserId.clearValidators();
    }
    this.form.controls.memberUserId.updateValueAndValidity();
    this.form.patchValue({
      memberUserId: null,
      memberName: '',
      employeeId: '',
      email: '',
      phone: '',
    });
  }

  protected onSystemMemberSelected(userId: string | null): void {
    const user = this.systemMembers().find((u) => u.id === userId);
    if (!user) {
      this.form.patchValue({
        memberName: '',
        employeeId: '',
        email: '',
        phone: '',
      });
      return;
    }
    this.form.patchValue({
      memberName: user.displayName,
      employeeId: user.employeeId,
      email: user.email,
      phone: user.phone,
    });
  }

  protected onCompanionModeChange(mode: 'without' | 'with'): void {
    if (mode === 'without') {
      this.companions.set([]);
    }
  }

  protected openAddCompanion(): void {
    if (this.companions().length >= this.policy.maxCompanionsPerAssignment) {
      return;
    }
    this.editingCompanion.set(null);
    this.companionModalOpen.set(true);
  }

  protected openEditCompanion(draft: CompanionDraft): void {
    this.editingCompanion.set(draft);
    this.companionModalOpen.set(true);
  }

  protected onCompanionSaved(draft: CompanionDraft): void {
    const exists = this.companions().some((c) => c.localId === draft.localId);
    if (exists) {
      this.companions.update((list) => list.map((c) => (c.localId === draft.localId ? draft : c)));
    } else {
      if (this.companions().length >= this.policy.maxCompanionsPerAssignment) {
        return;
      }
      this.companions.update((list) => [...list, draft]);
    }
    this.companionModalOpen.set(false);
  }

  protected removeCompanion(localId: string): void {
    this.companions.update((list) => list.filter((c) => c.localId !== localId));
  }

  protected isControlInvalid(name: 'memberUserId' | 'memberName'): boolean {
    const ctrl = this.form.controls[name];
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  protected resetMemberForm(): void {
    this.form.reset({
      memberType: 'system',
      memberUserId: null,
      memberName: '',
      employeeId: '',
      email: '',
      phone: '',
      notes: '',
      companionMode: 'without',
    });
    this.form.controls.memberUserId.setValidators([Validators.required]);
    this.form.controls.memberUserId.updateValueAndValidity();
    this.companions.set([]);
    this.uploadedDocument.set(null);
    this.submitError.set(null);
  }

  protected submitAssignment(): void {
    const coordinatorId = this.selectedCoordinatorId();
    const dept = this.selectedDepartment();
    if (!coordinatorId || !dept) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.submitError.set('Please complete all required primary member fields.');
      return;
    }

    const activeCompanions =
      this.form.controls.companionMode.value === 'with' ? this.companions() : [];

    if (activeCompanions.length > this.policy.maxCompanionsPerAssignment) {
      this.submitError.set(
        `Maximum ${this.policy.maxCompanionsPerAssignment} companions are allowed.`,
      );
      return;
    }

    if (this.policy.requireDocumentOnAssignment && !this.uploadedDocument()) {
      this.submitError.set('Please attach the required supporting PDF document.');
      return;
    }

    if (this.requestedSeats() > dept.remainingCapacity) {
      this.submitError.set(
        `Requested capacity (${this.requestedSeats()}) exceeds remaining department capacity (${dept.remainingCapacity}).`,
      );
      return;
    }

    const raw = this.form.getRawValue();
    this.saving.set(true);
    this.submitError.set(null);

    this.assignmentService
      .createAssignment({
        tripDepartmentId: dept.id,
        coordinatorUserId: coordinatorId,
        memberType: raw.memberType,
        memberUserId: raw.memberUserId,
        memberName: raw.memberName,
        employeeId: raw.employeeId,
        email: raw.email,
        phone: raw.phone,
        notes: raw.notes,
        companions: activeCompanions.map(({ localId: _, ...rest }) => rest),
        document: this.uploadedDocument(),
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.notifications.showSuccess(
            `Registered ${raw.memberName} with ${activeCompanions.length} companion(s).`,
          );
          this.resetMemberForm();
          // Refresh Trip Department capacity summary
          this.assignmentService
            .getCoordinatorTripDepartments(coordinatorId)
            .subscribe((list) => this.eligibleDepartments.set(list));
        },
        error: (err: Error) => {
          this.saving.set(false);
          this.submitError.set(err.message || 'Failed to save member assignment.');
        },
      });
  }
}
