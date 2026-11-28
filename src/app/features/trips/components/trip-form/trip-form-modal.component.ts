import { Component, effect, inject, input, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TripSummary } from '../../../../core/data/atms-domain.models';
import { ModalDialogComponent } from '../../../../shared/components/modal-dialog/modal-dialog.component';
import { NotificationService } from '../../../../shared/services/notification.service';
import { TripsService } from '../../services/trips.service';

@Component({
  selector: 'app-trip-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, ModalDialogComponent],
  template: `
    <app-modal-dialog
      [open]="open()"
      [title]="trip() ? 'Edit Trip Year' : 'Create Trip Year'"
      size="md"
      [disableClose]="saving()"
      (closed)="closed.emit()"
    >
      <form [formGroup]="form" (ngSubmit)="submit()" id="tripForm" novalidate>
        @if (errorMessage()) {
          <div class="alert alert-danger py-2 small" role="alert">
            {{ errorMessage() }}
          </div>
        }

        <div class="mb-3">
          <label for="tripName" class="form-label">Trip Name <span class="text-danger">*</span></label>
          <input
            id="tripName"
            type="text"
            class="form-control"
            formControlName="name"
            placeholder="e.g., Annual Coastal Retreat 2027"
            [class.is-invalid]="isInvalid('name')"
          />
          @if (isInvalid('name')) {
            <div class="invalid-feedback">Trip name is required (min 3 characters).</div>
          }
        </div>

        <div class="row g-3 mb-3">
          <div class="col-md-6">
            <label for="tripYear" class="form-label">Trip Year <span class="text-danger">*</span></label>
            <input
              id="tripYear"
              type="number"
              class="form-control ltr-value"
              formControlName="year"
              [class.is-invalid]="isInvalid('year')"
            />
            @if (isInvalid('year')) {
              <div class="invalid-feedback">Enter a valid year between 2020 and 2100.</div>
            }
          </div>

          <div class="col-md-6">
            <label for="tripCapacity" class="form-label">
              Total Capacity <span class="text-danger">*</span>
            </label>
            <input
              id="tripCapacity"
              type="number"
              class="form-control ltr-value"
              formControlName="totalCapacity"
              [class.is-invalid]="isInvalid('totalCapacity')"
            />
            @if (isInvalid('totalCapacity')) {
              <div class="invalid-feedback">Total capacity must be at least 1.</div>
            }
            @if (trip(); as current) {
              <div class="form-text">
                Currently allocated: <span class="ltr-value">{{ current.allocatedCapacity }}</span>
              </div>
            }
          </div>
        </div>

        <div class="mb-2">
          <label for="tripDesc" class="form-label">Description (optional)</label>
          <textarea
            id="tripDesc"
            rows="3"
            class="form-control"
            formControlName="description"
            placeholder="Trip overview, destination notes, or guidelines..."
          ></textarea>
        </div>

        @if (!trip()) {
          <div class="alert alert-light border py-2 px-3 small mb-0 mt-3">
            <i class="bi bi-info-circle me-1 text-primary" aria-hidden="true"></i>
            New trips are created in <strong>Draft</strong> status. Open the trip after department allocations are configured.
          </div>
        }
      </form>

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
          form="tripForm"
          class="btn btn-sm btn-primary"
          [disabled]="saving()"
        >
          @if (saving()) {
            <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
          }
          {{ trip() ? 'Save Changes' : 'Create Trip' }}
        </button>
      </ng-container>
    </app-modal-dialog>
  `,
})
export class TripFormModalComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly tripsService = inject(TripsService);
  private readonly notifications = inject(NotificationService);

  readonly open = input.required<boolean>();
  readonly trip = input<TripSummary | null>(null);
  readonly closed = output<void>();
  readonly saved = output<void>();

  protected readonly saving = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    year: [new Date().getFullYear() + 1, [Validators.required, Validators.min(2020), Validators.max(2100)]],
    totalCapacity: [100, [Validators.required, Validators.min(1), Validators.max(100000)]],
    description: [''],
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        this.errorMessage.set(null);
        const current = this.trip();
        if (current) {
          this.form.reset({
            name: current.name,
            year: current.year,
            totalCapacity: current.totalCapacity,
            description: current.description ?? '',
          });
        } else {
          this.form.reset({
            name: '',
            year: new Date().getFullYear() + 1,
            totalCapacity: 100,
            description: '',
          });
        }
      }
    });
  }

  protected isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.saving.set(true);
    this.errorMessage.set(null);

    const editing = this.trip();
    const request$ = editing
      ? this.tripsService.updateTrip(editing.id, value)
      : this.tripsService.createTrip(value);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.notifications.showSuccess(
          editing ? 'Trip updated successfully.' : 'Trip created in Draft status.',
        );
        this.saved.emit();
      },
      error: (err: Error) => {
        this.saving.set(false);
        this.errorMessage.set(err.message || 'Unable to save trip.');
      },
    });
  }
}
