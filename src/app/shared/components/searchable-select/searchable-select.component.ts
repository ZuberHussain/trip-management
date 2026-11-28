import {
  Component,
  ElementRef,
  HostListener,
  computed,
  forwardRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface SelectOption<T = string> {
  readonly value: T;
  readonly label: string;
  readonly sublabel?: string;
  readonly sublabelLtr?: boolean;
  readonly disabled?: boolean;
}

@Component({
  selector: 'app-searchable-select',
  standalone: true,
  imports: [FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchableSelectComponent),
      multi: true,
    },
  ],
  template: `
    <div class="atms-select position-relative" [class.disabled]="isDisabled()">
      <div class="input-group input-group-sm">
        <button
          type="button"
          class="form-select text-start d-flex align-items-center justify-content-between gap-2 atms-select-trigger"
          [class.is-invalid]="invalid()"
          [disabled]="isDisabled()"
          (click)="toggleOpen($event)"
          (keydown)="onTriggerKeydown($event)"
          [attr.aria-expanded]="isOpen()"
          [attr.aria-label]="ariaLabel()"
          aria-haspopup="listbox"
        >
          <span class="text-truncate" [class.text-muted]="!selectedOption()">
            {{ selectedOption()?.label ?? placeholder() }}
          </span>
        </button>
        @if (clearable() && selectedValue() !== null && selectedValue() !== '' && !isDisabled()) {
          <button
            type="button"
            class="btn btn-outline-secondary"
            aria-label="Clear selection"
            title="Clear selection"
            (click)="clearSelection($event)"
          >
            <i class="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        }
      </div>

      @if (isOpen()) {
        <div class="atms-select-panel" (click)="$event.stopPropagation()">
          <div class="p-2 border-bottom">
            <input
              type="search"
              class="form-control form-control-sm"
              placeholder="Filter options..."
              aria-label="Filter options"
              [ngModel]="query()"
              (ngModelChange)="onQueryChange($event)"
              (keydown)="onSearchKeydown($event)"
              autofocus
            />
          </div>

          @if (loading()) {
            <div class="p-3 text-center small text-muted">
              <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
              Loading...
            </div>
          } @else if (filteredOptions().length === 0) {
            <div class="p-3 text-center small text-muted">{{ emptyText() }}</div>
          } @else {
            <ul class="list-unstyled mb-0 atms-select-list" role="listbox">
              @for (option of filteredOptions(); track option.value; let i = $index) {
                <li role="option" [attr.aria-selected]="option.value === selectedValue()">
                  <button
                    type="button"
                    class="atms-select-option"
                    [class.selected]="option.value === selectedValue()"
                    [class.highlighted]="i === highlightedIndex()"
                    [disabled]="option.disabled"
                    (click)="selectOption(option)"
                  >
                    <div class="d-flex align-items-center justify-content-between gap-2">
                      <span class="fw-medium">{{ option.label }}</span>
                      @if (option.value === selectedValue()) {
                        <i class="bi bi-check2 text-primary" aria-hidden="true"></i>
                      }
                    </div>
                    @if (option.sublabel) {
                      <div
                        class="text-muted"
                        style="font-size: 0.75rem;"
                        [class.ltr-value]="option.sublabelLtr"
                      >
                        {{ option.sublabel }}
                      </div>
                    }
                  </button>
                </li>
              }
            </ul>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .atms-select-trigger {
        cursor: pointer;
        background-color: var(--atms-surface);
      }

      .atms-select-panel {
        position: absolute;
        inset-block-start: calc(100% + 4px);
        inset-inline-start: 0;
        inset-inline-end: 0;
        background-color: var(--atms-surface);
        border: 1px solid var(--atms-border-strong);
        border-radius: var(--atms-radius-md);
        box-shadow: var(--atms-shadow-md);
        z-index: 1055;
      }

      .atms-select-list {
        max-block-size: 240px;
        overflow-y: auto;
      }

      .atms-select-option {
        display: block;
        inline-size: 100%;
        text-align: start;
        background: transparent;
        border: 0;
        border-block-end: 1px solid var(--atms-border);
        padding-block: 0.45rem;
        padding-inline: 0.75rem;
        font-size: 0.85rem;
        color: var(--atms-text);
        cursor: pointer;
      }

      .atms-select-option:last-child {
        border-block-end: 0;
      }

      .atms-select-option:hover:not(:disabled),
      .atms-select-option.highlighted:not(:disabled) {
        background-color: var(--atms-surface-muted);
      }

      .atms-select-option.selected {
        background-color: var(--atms-primary-subtle);
      }

      .atms-select-option:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
    `,
  ],
})
export class SearchableSelectComponent<T = string> implements ControlValueAccessor {
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  readonly options = input.required<readonly SelectOption<T>[]>();
  readonly value = input<T | null>(null);
  readonly placeholder = input<string>('Select an option...');
  readonly ariaLabel = input<string>('Select option');
  readonly emptyText = input<string>('No matching options');
  readonly clearable = input<boolean>(true);
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly invalid = input<boolean>(false);
  readonly valueChange = output<T | null>();

  private readonly cvaValue = signal<T | null>(null);
  private readonly cvaDisabled = signal<boolean>(false);
  private useCvaValue = false;

  protected readonly isOpen = signal<boolean>(false);
  protected readonly query = signal<string>('');
  protected readonly highlightedIndex = signal<number>(0);

  private onChange: (value: T | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly selectedValue = computed(() =>
    this.useCvaValue ? this.cvaValue() : this.value(),
  );

  protected readonly selectedOption = computed(() => {
    const val = this.selectedValue();
    return this.options().find((opt) => opt.value === val) ?? null;
  });

  protected readonly filteredOptions = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) {
      return this.options();
    }
    return this.options().filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.sublabel?.toLowerCase().includes(q) ?? false),
    );
  });

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }

  writeValue(value: T | null): void {
    this.useCvaValue = true;
    this.cvaValue.set(value);
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.useCvaValue = true;
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected toggleOpen(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isDisabled()) {
      return;
    }
    this.isOpen.update((open) => !open);
    if (this.isOpen()) {
      this.query.set('');
      this.highlightedIndex.set(0);
    }
  }

  protected close(): void {
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.onTouched();
    }
  }

  protected onQueryChange(val: string): void {
    this.query.set(val);
    this.highlightedIndex.set(0);
  }

  protected selectOption(option: SelectOption<T>): void {
    if (option.disabled) {
      return;
    }
    if (this.useCvaValue) {
      this.cvaValue.set(option.value);
    }
    this.onChange(option.value);
    this.onTouched();
    this.valueChange.emit(option.value);
    this.isOpen.set(false);
  }

  protected clearSelection(event: MouseEvent): void {
    event.stopPropagation();
    if (this.useCvaValue) {
      this.cvaValue.set(null);
    }
    this.onChange(null);
    this.onTouched();
    this.valueChange.emit(null);
    this.isOpen.set(false);
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!this.isOpen()) {
        this.isOpen.set(true);
        this.query.set('');
        this.highlightedIndex.set(0);
      }
    } else if (event.key === 'Escape') {
      this.close();
    }
  }

  protected onSearchKeydown(event: KeyboardEvent): void {
    const items = this.filteredOptions();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (items.length > 0) {
        this.highlightedIndex.update((idx) => (idx + 1) % items.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (items.length > 0) {
        this.highlightedIndex.update((idx) => (idx - 1 + items.length) % items.length);
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = items[this.highlightedIndex()];
      if (target && !target.disabled) {
        this.selectOption(target);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    }
  }
}
