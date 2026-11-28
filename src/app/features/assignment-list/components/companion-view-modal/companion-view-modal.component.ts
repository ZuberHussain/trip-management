import { Component, computed, input, output, signal } from '@angular/core';import { CommonModule } from '@angular/common';
import { ModalDialogComponent } from '../../../../shared/components/modal-dialog/modal-dialog.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { MemberAssignmentView } from '../../../../core/data/atms-domain.models';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-companion-view-modal',
  standalone: true,
  imports: [CommonModule, ModalDialogComponent, ConfirmDialogComponent, StatusBadgeComponent],
  template: `
    @if (!assignment()!) {
      <div class="text-muted small">Loading assignment details...</div>
    } @else {
      <app-modal-dialog
        [open]="open()"
        [title]="'Assignment Details'"
        size="md"
        (closed)="closed.emit()"
      >
        <div class="mb-3">
          <div class="fw-semibold text-dark">{{ assignment()!.memberName }}</div>
          <div class="text-muted small ltr-value">
            {{ assignment()!.employeeId ?? 'External Member' }} ·
            {{ assignment()!.departmentName }} · {{ assignment()!.tripName }} ({{ assignment()!.tripYear }})
          </div>
          <div class="text-muted small mt-1">
            Registered: {{ formatDate(assignment()!.registrationDate) }} ·
            Coordinator: {{ assignment()!.coordinatorName }}
          </div>
        </div>

        <div class="atms-card p-3 mb-3">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <div class="fw-semibold small text-dark">Companions ({{ assignment()!.companionCount }})</div>
            <app-status-badge [status]="assignment()!.documentStatus" />
          </div>

          @if (assignment()!.companions.length === 0) {
            <div class="p-3 rounded border bg-light text-muted small">
              No companions registered for this primary member.
            </div>
          } @else {
            <div class="table-responsive">
              <table class="table table-hover align-middle">
                <thead>
                  <tr>
                    <th class="text-start small fw-semibold text-muted text-uppercase">Full Name</th>
                    <th class="text-start small fw-semibold text-muted text-uppercase">Relationship</th>
                    <th class="ltr-value text-start small fw-semibold text-muted text-uppercase">Phone</th>
                    <th class="ltr-value text-start small fw-semibold text-muted text-uppercase">ID / Ref</th>
                    <th class="ltr-value text-start small fw-semibold text-muted text-uppercase">DOB</th>
                    <th class="text-start small fw-semibold text-muted text-uppercase">Gender</th>
                  </tr>
                </thead>
                <tbody>
                  @for (cmp of assignment()!.companions; track cmp.id) {
                    <tr>
                      <td class="ltr-value">{{ cmp.fullName }}</td>
                      <td><span class="badge text-bg-light border">{{ cmp.relationship }}</span></td>
                      <td class="ltr-value">{{ cmp.phone ?? '—' }}</td>
                      <td class="ltr-value">{{ cmp.identityNumber ?? '—' }}</td>
                      <td class="ltr-value">{{ cmp.dateOfBirth ?? '—' }}</td>
                      <td>{{ cmp.gender ?? 'Not specified' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>

        <div class="atms-card p-3 mb-3">
          <div class="fw-semibold small text-dark mb-2">Supporting Document</div>
          @if (assignment()!.document; as doc) {
            <div class="d-flex align-items-center gap-3">
              <i class="bi bi-file-earmark-pdf text-danger fs-5" aria-hidden="true"></i>
              <div class="min-w-0">
                <div class="small fw-medium text-truncate ltr-value">{{ doc.fileName }}</div>
                <div class="text-muted ltr-value" style="font-size: 0.75rem;">
                  {{ formatSize(doc.fileSize) }} · {{ doc.contentType }}
                </div>
              </div>
              <button
                type="button"
                class="btn btn-sm btn-outline-primary"
                (click)="downloadDocument(doc)"
              >
                <i class="bi bi-download me-1" aria-hidden="true"></i>
                Download
              </button>
            </div>
          } @else {
            <div class="text-muted small">No document attached.</div>
          }
        </div>
      </app-modal-dialog>

      <app-confirm-dialog
        [open]="confirmDeleteOpen()"
        [title]="'Withdraw Assignment'"
        [message]="withdrawMessage()"
        [confirmLabel]="'Withdraw'"
        [variant]="'danger'"
        [loading]="deleting()"
        (confirmed)="onConfirmDelete()"
        (cancelled)="confirmDeleteOpen.set(false)"
      />
    }
  `,
})
export class CompanionViewModalComponent {
  readonly open = input.required<boolean>();
  readonly assignment = input<MemberAssignmentView | null>(null);
  readonly closed = output<void>();

  readonly confirmDeleteOpen = signal<boolean>(false);
  readonly deleting = signal<boolean>(false);

  protected readonly withdrawMessage = computed(() => {
    const target = this.assignment()!;
    return target
      ? `Withdrawing ${target.memberName}'s registration will remove this assignment and refresh department capacity.`
      : '';
  });

  protected formatDate = (value: string | null) => {
    if (!value) {
      return '—';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return String(value);
    }
    return date.toISOString().slice(0, 10);
  };

  protected formatSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  protected downloadDocument(doc: { fileName: string; previewUrl?: string }): void {
    if (doc.previewUrl) {
      const link = document.createElement('a');
      link.href = doc.previewUrl;
      link.download = doc.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
    // Placeholder: real file download is deferred to backend integration.
  }

  protected onConfirmDelete(): void {
    this.deleting.set(true);
    // Mock withdrawal: mark assignment as Withdrawn. Real deletion is backend-owned.
    this.deleting.set(false);
    this.confirmDeleteOpen.set(false);
    this.closed.emit();
  }
}
