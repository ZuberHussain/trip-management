import { Component, effect, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CompanionRelationship } from '../../../../core/data/atms-domain.models';
import { ModalDialogComponent } from '../../../../shared/components/modal-dialog/modal-dialog.component';
import { CompanionDraft } from '../../models/member-assignment.models';

const RELATIONSHIPS: readonly CompanionRelationship[] = [
  'Spouse',
  'Child',
  'Parent',
  'Sibling',
  'Other',
];

@Component({
  selector: 'app-companion-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, ModalDialogComponent],
  template: `
    <app-modal-dialog
      [open]="open()"
      [title]="companion() ? 'Edit Companion' : 'Add Companion'"
      size="md"
      (closed)="closed.emit()"
    >
      <form [formGroup]="form" (ngSubmit)="submit()" id="companionForm" novalidate>
        <div class="row g-3">
          <div class="col-md-7">
            <label for="cmpFullName" class="form-label">Full Name <span class="text-danger">*</span></label>
            <input
              id="cmpFullName"
              type="text"
              class="form-control"
              formControlName="fullName"
              placeholder="Companion full name"
              [class.is-invalid]="isInvalid('fullName')"
            />
            @if (isInvalid('fullName')) {
              <div class="invalid-feedback">Companion full name is required.</div>
            }
          </div>

          <div class="col-md-5">
            <label for="cmpRelationship" class="form-label">
              Relationship <span class="text-danger">*</span>
            </label>
            <select
              id="cmpRelationship"
              class="form-select"
              formControlName="relationship"
              [class.is-invalid]="isInvalid('relationship')"
            >
              @for (rel of relationships; track rel) {
                <option [value]="rel">{{ rel }}</option>
              }
            </select>
          </div>

          <div class="col-md-6">
            <label for="cmpPhone" class="form-label">Phone (optional)</label>
            <input
              id="cmpPhone"
              type="tel"
              class="form-control ltr-value"
              formControlName="phone"
              placeholder="+1-555-0100"
            />
          </div>

          <div class="col-md-6">
            <label for="cmpIdentity" class="form-label">Identity / Passport No. (optional)</label>
            <input
              id="cmpIdentity"
              type="text"
              class="form-control ltr-value"
              formControlName="identityNumber"
              placeholder="ID-12345"
            />
          </div>

          <div class="col-md-6">
            <label for="cmpDob" class="form-label">Date of Birth (optional)</label>
            <input id="cmpDob" type="date" class="form-control ltr-value" formControlName="dateOfBirth" />
          </div>

          <div class="col-md-6">
            <label for="cmpGender" class="form-label">Gender (optional)</label>
            <select id="cmpGender" class="form-select" formControlName="gender">
              <option value="">Not specified</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>
      </form>

      <ng-container modal-footer>
        <button type="button" class="btn btn-sm btn-outline-secondary" (click)="closed.emit()">
          Cancel
        </button>
        <button type="submit" form="companionForm" class="btn btn-sm btn-primary">
          {{ companion() ? 'Update Companion' : 'Add Companion' }}
        </button>
      </ng-container>
    </app-modal-dialog>
  `,
})
export class CompanionFormModalComponent {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly open = input.required<boolean>();
  readonly companion = input<CompanionDraft | null>(null);
  readonly closed = output<void>();
  readonly saved = output<CompanionDraft>();

  protected readonly relationships = RELATIONSHIPS;

  protected readonly form = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    relationship: ['Spouse' as CompanionRelationship, [Validators.required]],
    phone: [''],
    identityNumber: [''],
    dateOfBirth: [''],
    gender: [''],
  });

  constructor() {
    effect(() => {
      if (this.open()) {
        const current = this.companion();
        if (current) {
          this.form.reset({
            fullName: current.fullName,
            relationship: current.relationship,
            phone: current.phone ?? '',
            identityNumber: current.identityNumber ?? '',
            dateOfBirth: current.dateOfBirth ?? '',
            gender: current.gender ?? '',
          });
        } else {
          this.form.reset({
            fullName: '',
            relationship: 'Spouse',
            phone: '',
            identityNumber: '',
            dateOfBirth: '',
            gender: '',
          });
        }
      }
    });
  }

  protected isInvalid(name: 'fullName' | 'relationship'): boolean {
    const ctrl = this.form.controls[name];
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const existing = this.companion();
    const draft: CompanionDraft = {
      localId: existing?.localId ?? `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fullName: raw.fullName.trim(),
      relationship: raw.relationship,
      phone: raw.phone.trim() || undefined,
      identityNumber: raw.identityNumber.trim() || undefined,
      dateOfBirth: raw.dateOfBirth || undefined,
      gender: (raw.gender as CompanionDraft['gender']) || undefined,
    };

    this.saved.emit(draft);
  }
}
