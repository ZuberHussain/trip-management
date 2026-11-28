import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Department, SystemUser, TripSummary } from '../../../../core/data/atms-domain.models';
import { ModalDialogComponent } from '../../../../shared/components/modal-dialog/modal-dialog.component';
import {
  SearchableSelectComponent,
  SelectOption,
} from '../../../../shared/components/searchable-select/searchable-select.component';
import { NotificationService } from '../../../../shared/services/notification.service';
import { TripsService } from '../../services/trips.service';

@Component({
  selector: 'app-department-trip-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, ModalDialogComponent, SearchableSelectComponent],
  template: `
    <app-modal-dialog
      [open]="open()"
      title="Add Department Allocation"
      size="md"
      [disableClose]="saving()"
      (closed)="closed.emit()"
    >
      @if (trip(); as currentTrip) {
        <div class="p-3 rounded border bg-light mb-3 small">
          <div class="fw-semibold text-dark">{{ currentTrip.name }} ({{ currentTrip.year }})</div>
          <div class="text-muted mt-1 d-flex flex-wrap gap-3">
            <span>Total Capacity: <strong class="ltr-value">{{ currentTrip.totalCapacity }}</strong></span>
            <span>Allocated: <strong class="ltr-value">{{ currentTrip.allocatedCapacity }}</strong></span>
            <span>
              Unallocated Remaining:
              <strong class="ltr-value text-primary">{{ currentTrip.unallocatedCapacity }}</strong>
            </span>
          </div>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" id="deptTripForm" novalidate>
          @if (errorMessage()) {
            <div class="alert alert-danger py-2 small" role="alert">{{ errorMessage() }}</div>
          }

          <div class="mb-3">
            <label class="form-label">Department <span class="text-danger">*</span></label>
            <app-searchable-select
              formControlName="departmentId"
              [options]="departmentOptions()"
              placeholder="Select department..."
              emptyText="All active departments are already allocated to this trip"
              [invalid]="isInvalid('departmentId')"
            />
            @if (isInvalid('departmentId')) {
              <div class="text-danger small mt-1">Department selection is required.</div>
            }
          </div>

          <div class="mb-3">
            <label for="deptCapacity" class="form-label">
              Allocated Capacity <span class="text-danger">*</span>
            </label>
            <input
              id="deptCapacity"
              type="number"
              class="form-control ltr-value"
              formControlName="allocatedCapacity"
              [max]="currentTrip.unallocatedCapacity"
              [class.is-invalid]="isInvalid('allocatedCapacity')"
            />
            @if (isInvalid('allocatedCapacity')) {
              <div class="invalid-feedback">
                Enter a positive integer up to {{ currentTrip.unallocatedCapacity }}.
              </div>
            }
          </div>

          <div class="mb-3">
            <label class="form-label">Coordinator (optional)</label>
            <app-searchable-select
              formControlName="coordinatorUserId"
              [options]="coordinatorOptions()"
              placeholder="Assign coordinator now or later..."
            />
          </div>

          <div class="mb-0">
            <label for="deptDesc" class="form-label">Notes (optional)</label>
            <textarea
              id="deptDesc"
              rows="2"
              class="form-control"
              formControlName="description"
              placeholder="Department allocation notes..."
            ></textarea>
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
          form="deptTripForm"
          class="btn btn-sm btn-primary"
          [disabled]="saving() || departmentOptions().length === 0"
        >
          @if (saving()) {
            <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
          }
          Save Allocation
        </button>
      </ng-container>
    </app-modal-dialog>
  `,
})
export class DepartmentTripFormModalComponent {
  private readonly fb = inject(FormBuilder);
  private readonly tripsService = inject(TripsService);
  private readonly notifications = inject(NotificationService);

  readonly open = input.required<boolean>();
  readonly trip = input<TripSummary | null>(null);
  readonly closed = output<void>();
  readonly saved = output<void>();

  protected readonly saving = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);
  private readonly availableDepartments = signal<readonly Department[]>([]);
  private readonly coordinators = signal<readonly SystemUser[]>([]);

  protected readonly departmentOptions = computed<readonly SelectOption<string>[]>(() =>
    this.availableDepartments().map((d) => ({
      value: d.id,
      label: d.name,
      sublabel: d.code,
      sublabelLtr: true,
    })),
  );

  protected readonly coordinatorOptions = computed<readonly SelectOption<string>[]>(() =>
    this.coordinators().map((u) => ({
      value: u.id,
      label: u.displayName,
      sublabel: `${u.employeeId} · ${u.email}`,
      sublabelLtr: true,
    })),
  );

  protected readonly form = this.fb.group({
    departmentId: this.fb.control<string | null>(null, [Validators.required]),
    allocatedCapacity: this.fb.control<number>(10, [Validators.required, Validators.min(1)]),
    coordinatorUserId: this.fb.control<string | null>(null),
    description: this.fb.control<string>(''),
  });

  constructor() {
    effect(() => {
      const currentTrip = this.trip();
      if (this.open() && currentTrip) {
        this.errorMessage.set(null);
        const maxCap = Math.max(1, currentTrip.unallocatedCapacity);
        this.form.controls.allocatedCapacity.setValidators([
          Validators.required,
          Validators.min(1),
          Validators.max(currentTrip.unallocatedCapacity),
        ]);
        this.form.reset({
          departmentId: null,
          allocatedCapacity: Math.min(20, maxCap),
          coordinatorUserId: null,
          description: '',
        });

        this.tripsService
          .getAvailableDepartmentsForTrip(currentTrip.id)
          .subscribe((depts) => this.availableDepartments.set(depts));
        this.tripsService
          .getEligibleCoordinators()
          .subscribe((users) => this.coordinators.set(users));
      }
    });
  }

  protected isInvalid(name: 'departmentId' | 'allocatedCapacity'): boolean {
    const ctrl = this.form.controls[name];
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  protected submit(): void {
    const currentTrip = this.trip();
    if (!currentTrip) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    if (!raw.departmentId || !raw.allocatedCapacity) {
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);

    this.tripsService
      .addDepartmentToTrip({
        tripId: currentTrip.id,
        departmentId: raw.departmentId,
        allocatedCapacity: raw.allocatedCapacity,
        coordinatorUserId: raw.coordinatorUserId,
        description: raw.description ?? undefined,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.notifications.showSuccess('Department allocated to trip successfully.');
          this.saved.emit();
        },
        error: (err: Error) => {
          this.saving.set(false);
          this.errorMessage.set(err.message || 'Failed to allocate department.');
        },
      });
  }
}
