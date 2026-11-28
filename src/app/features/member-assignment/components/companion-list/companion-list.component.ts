import { Component, input, output } from '@angular/core';
import { CompanionDraft } from '../../models/member-assignment.models';

@Component({
  selector: 'app-companion-list',
  standalone: true,
  template: `
    @if (companions().length === 0) {
      <div class="p-3 rounded border bg-light text-muted small">
        No companions added yet. Click <strong>Add Companion</strong> to register up to {{ maxCompanions() }} companions.
      </div>
    } @else {
      <div class="row g-2">
        @for (cmp of companions(); track cmp.localId; let idx = $index) {
          <div class="col-12 col-md-6">
            <div class="p-3 rounded border bg-white h-100 d-flex justify-content-between align-items-start gap-2">
              <div class="min-w-0">
                <div class="fw-semibold small text-dark">
                  <span class="text-muted me-1 ltr-value">#{{ idx + 1 }}</span>
                  {{ cmp.fullName }}
                </div>
                <div class="mt-1">
                  <span class="badge text-bg-light border">{{ cmp.relationship }}</span>
                  @if (cmp.gender) {
                    <span class="badge text-bg-light border ms-1">{{ cmp.gender }}</span>
                  }
                </div>
                <div class="text-muted mt-2" style="font-size: 0.78rem;">
                  @if (cmp.phone) {
                    <div class="ltr-value">Phone: {{ cmp.phone }}</div>
                  }
                  @if (cmp.identityNumber) {
                    <div class="ltr-value">ID: {{ cmp.identityNumber }}</div>
                  }
                  @if (cmp.dateOfBirth) {
                    <div class="ltr-value">DOB: {{ cmp.dateOfBirth }}</div>
                  }
                </div>
              </div>

              @if (!readonly()) {
                <div class="d-flex gap-1 flex-shrink-0">
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-secondary"
                    aria-label="Edit companion"
                    (click)="edit.emit(cmp)"
                  >
                    <i class="bi bi-pencil" aria-hidden="true"></i>
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm btn-outline-danger"
                    aria-label="Remove companion"
                    (click)="remove.emit(cmp.localId)"
                  >
                    <i class="bi bi-trash" aria-hidden="true"></i>
                  </button>
                </div>
              }
            </div>
          </div>
        }
      </div>
    }
  `,
})
export class CompanionListComponent {
  readonly companions = input.required<readonly CompanionDraft[]>();
  readonly maxCompanions = input<number>(4);
  readonly readonly = input<boolean>(false);

  readonly edit = output<CompanionDraft>();
  readonly remove = output<string>();
}
