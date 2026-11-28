import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SystemUser, TripDepartmentSummary } from '../../../../core/data/atms-domain.models';
import { ModalDialogComponent } from '../../../../shared/components/modal-dialog/modal-dialog.component';
import {
  SearchableSelectComponent,
  SelectOption,
} from '../../../../shared/components/searchable-select/searchable-select.component';
import { NotificationService } from '../../../../shared/services/notification.service';
import { DepartmentAllocationService } from '../../services/department-allocation.service';

@Component({
  selector: 'app-coordinator-assignment-modal',
  standalone: true,
  imports: [ReactiveFormsModule, ModalDialogComponent, SearchableSelectComponent],
  template: `
    <app-modal-dialog
      [open]="open()"
      title="Assign Department Coordinator"
      size="md"
      [disableClose]="saving()"
      (closed)="closed.emit()"
    >
      @if (tripDepartment(); as td) {
        <div class="p-3 rounded border bg-light mb-3 small">
          <div class="fw-semibold text-dark">
            {{ td.departmentName }} (<span class="ltr-value">{{ td.departmentCode }}</span>)
          </div>
          <div class="text-muted mt-1">
            Trip: {{ td.tripName }} (<span class="ltr-value">{{ td.tripYear }}</span>) &middot;
            Allocated Capacity: <strong class="ltr-value">{{ td.allocatedCapacity }}</strong>
          </div>
          @if (td.coordinatorName) {
            <div class="text-muted mt-1">
              Current Coordinator: <strong>{{ td.coordinatorName }}</strong>
            </div>
          }
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" id="assignCoordinatorForm" novalidate>
          @if (errorMessage()) {
            <div class="alert alert-danger py-2 small" role="alert">{{ errorMessage() }}</div>
          }

          <div class="mb-2">
            <label class="form-label">Eligible Coordinator <span class="text-danger">*</span></label>
            <app-searchable-select
              formControlName="coordinatorUserId"
              [options]="coordinatorOptions()"
              placeholder="Search and select coordinator..."
              [invalid]="form.controls.coordinatorUserId.invalid && form.controls.coordinatorUserId.touched"
            />
            @if (form.controls.coordinatorUserId.invalid && form.controls.coordinatorUserId.touched) {
              <div class="text-danger small mt-1">Please select an eligible coordinator.</div>
            }
          </div>
        </form>
      }

      <ng-container modal-footer>
        <button
          type="button"
          class="btn btn-sm btn-outline-secondary"
          [disabled]="saving()"
          (click)="closed.emit()"
        >
          Cancel
        </button>
        <button
          type="submit"
          form="assignCoordinatorForm"
          class="btn btn-sm btn-primary"
          [disabled]="saving()"
        >
          @if (saving()) {
            <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
          }
          Save Coordinator
        </button>
      </ng-container>
    </app-modal-dialog>
  `,
})
export class CoordinatorAssignmentModalComponent {
  private readonly fb = inject(FormBuilder);
  private readonly allocationService = inject(DepartmentAllocationService);
  private readonly notifications = inject(NotificationService);

  readonly open = input.required<boolean>();
  readonly tripDepartment = input<TripDepartmentSummary | null>(null);
  readonly closed = output<void>();
  readonly saved = output<void>();

  protected readonly saving = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);
  private readonly eligibleUsers = signal<readonly SystemUser[]>([]);

  protected readonly coordinatorOptions = computed<readonly SelectOption<string>[]>(() =>
    this.eligibleUsers().map((u) => ({
      value: u.id,
      label: u.displayName,
      sublabel: `${u.employeeId} · ${u.email}`,
      sublabelLtr: true,
    })),
  );

  protected readonly form = this.fb.group({
    coordinatorUserId: this.fb.control<string | null>(null, [Validators.required]),
  });

  constructor() {
    effect(() => {
      const td = this.tripDepartment();
      if (this.open() && td) {
        this.errorMessage.set(null);
        this.form.reset({ coordinatorUserId: td.coordinatorUserId });
        this.allocationService
          .searchEligibleCoordinators()
          .subscribe((users) => this.eligibleUsers.set(users));
      }
    });
  }

  protected submit(): void {
    const td = this.tripDepartment();
    if (!td) {
      return;
    }

    if (this.form.invalid || !this.form.controls.coordinatorUserId.value) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);

    this.allocationService
      .assignCoordinator({
        tripDepartmentId: td.id,
        coordinatorUserId: this.form.controls.coordinatorUserId.value,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.notifications.showSuccess('Coordinator assigned successfully.');
          this.saved.emit();
        },
        error: (err: Error) => {
          this.saving.set(false);
          this.errorMessage.set(err.message || 'Failed to assign coordinator.');
        },
      });
  }
}
