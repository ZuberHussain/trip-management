import { Component, computed, input, output, signal } from '@angular/core';

export interface UploadedDocumentMeta {
  readonly fileName: string;
  readonly contentType: string;
  readonly extension: string;
  readonly fileSize: number;
  readonly previewUrl?: string;
}

@Component({
  selector: 'app-document-upload',
  standalone: true,
  template: `
    <div class="atms-upload-box p-3 rounded border" [class.border-danger]="validationError()">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
        <div>
          <div class="fw-medium small text-dark">
            {{ label() }}
            @if (required()) {
              <span class="text-danger">*</span>
            }
          </div>
          <div class="text-muted" style="font-size: 0.78rem;">
            Accepted: <span class="ltr-value">{{ acceptedExtensions().join(', ') }}</span> &middot;
            Max size: <span class="ltr-value">{{ maxSizeMb() }} MB</span>
          </div>
        </div>

        @if (!disabled()) {
          <label class="btn btn-sm btn-outline-primary mb-0" style="cursor: pointer;">
            <i class="bi bi-upload me-1" aria-hidden="true"></i>
            {{ value() ? 'Replace File' : 'Select PDF' }}
            <input
              type="file"
              class="d-none"
              [accept]="acceptedExtensions().join(',')"
              (change)="onFileSelected($event)"
            />
          </label>
        }
      </div>

      @if (value(); as doc) {
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 p-2 rounded bg-light border">
          <div class="d-flex align-items-center gap-2 min-w-0">
            <i class="bi bi-file-earmark-pdf text-danger fs-5" aria-hidden="true"></i>
            <div class="min-w-0">
              <div class="small fw-medium text-truncate ltr-value">{{ doc.fileName }}</div>
              <div class="text-muted ltr-value" style="font-size: 0.75rem;">
                {{ formatBytes(doc.fileSize) }} &middot; {{ doc.contentType }}
              </div>
            </div>
          </div>
          @if (!disabled()) {
            <button
              type="button"
              class="btn btn-sm btn-outline-danger"
              aria-label="Remove document"
              (click)="removeFile()"
            >
              <i class="bi bi-trash" aria-hidden="true"></i>
              Remove
            </button>
          }
        </div>
      } @else {
        <div class="text-muted small py-2">
          <i class="bi bi-paperclip me-1" aria-hidden="true"></i>
          No document attached yet.
        </div>
      }

      @if (validationError()) {
        <div class="text-danger small mt-2" role="alert">
          <i class="bi bi-exclamation-circle me-1" aria-hidden="true"></i>
          {{ validationError() }}
        </div>
      }
    </div>
  `,
  styles: [
    `
      .atms-upload-box {
        background-color: var(--atms-surface);
        border-style: dashed !important;
      }
    `,
  ],
})
export class DocumentUploadComponent {
  readonly label = input<string>('Supporting Document (PDF)');
  readonly required = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly value = input<UploadedDocumentMeta | null>(null);
  readonly acceptedMimeTypes = input<readonly string[]>(['application/pdf']);
  readonly acceptedExtensions = input<readonly string[]>(['.pdf']);
  readonly maxSizeBytes = input<number>(5 * 1024 * 1024);

  readonly fileChange = output<UploadedDocumentMeta | null>();

  protected readonly validationError = signal<string | null>(null);
  protected readonly maxSizeMb = computed(() =>
    Math.round((this.maxSizeBytes() / (1024 * 1024)) * 10) / 10,
  );

  protected onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    inputEl.value = '';

    if (!file) {
      return;
    }

    const extension = `.${file.name.split('.').pop()?.toLowerCase() ?? ''}`;
    const validExt = this.acceptedExtensions().includes(extension);
    const validMime =
      this.acceptedMimeTypes().length === 0 ||
      this.acceptedMimeTypes().includes(file.type) ||
      (file.type === '' && validExt);

    if (!validExt || !validMime) {
      this.validationError.set(
        `Invalid file format. Only ${this.acceptedExtensions().join(', ')} files are allowed.`,
      );
      return;
    }

    if (file.size > this.maxSizeBytes()) {
      this.validationError.set(
        `File exceeds the maximum allowed size of ${this.maxSizeMb()} MB.`,
      );
      return;
    }

    this.validationError.set(null);
    const previewUrl =
      typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
        ? URL.createObjectURL(file)
        : undefined;

    this.fileChange.emit({
      fileName: file.name,
      contentType: file.type || 'application/pdf',
      extension,
      fileSize: file.size,
      previewUrl,
    });
  }

  protected removeFile(): void {
    this.validationError.set(null);
    this.fileChange.emit(null);
  }

  protected formatBytes(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
}
