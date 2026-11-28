import { Component, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-input',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="input-group input-group-sm">
      <span class="input-group-text bg-white">
        <i class="bi bi-search text-muted" aria-hidden="true"></i>
      </span>
      <input
        type="search"
        class="form-control"
        [placeholder]="placeholder()"
        [attr.aria-label]="ariaLabel()"
        [ngModel]="value()"
        (ngModelChange)="value.set($event)"
        (keydown.enter)="submitted.emit(value())"
      />
      @if (value()) {
        <button
          type="button"
          class="btn btn-outline-secondary"
          aria-label="Clear search"
          (click)="clear()"
        >
          <i class="bi bi-x-lg" aria-hidden="true"></i>
        </button>
      }
    </div>
  `,
})
export class SearchInputComponent {
  readonly value = model<string>('');
  readonly placeholder = input<string>('Search...');
  readonly ariaLabel = input<string>('Search');
  readonly submitted = output<string>();

  protected clear(): void {
    this.value.set('');
    this.submitted.emit('');
  }
}
