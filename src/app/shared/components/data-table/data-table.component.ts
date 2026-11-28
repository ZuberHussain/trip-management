import {
  Component,
  ContentChildren,
  Directive,
  QueryList,
  TemplateRef,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { SortDirection } from '../../models/page-request.model';
import { TableActionItem, TableColumn } from '../../models/table-column.model';
import { ActionDropdownComponent } from '../action-dropdown/action-dropdown.component';
import { EmptyStateComponent } from '../empty-state/empty-state.component';
import { ErrorStateComponent } from '../error-state/error-state.component';
import { LoadingStateComponent } from '../loading-state/loading-state.component';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';

@Directive({
  selector: 'ng-template[tableCell]',
  standalone: true,
})
export class TableCellDirective {
  readonly key = input.required<string>({ alias: 'tableCell' });
  readonly template = inject(TemplateRef<unknown>);
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [
    CommonModule,
    ActionDropdownComponent,
    LoadingStateComponent,
    EmptyStateComponent,
    ErrorStateComponent,
    StatusBadgeComponent,
  ],
  template: `
    <div class="atms-card">
      @if (error()) {
        <div class="p-3">
          <app-error-state [message]="error()!" (retry)="retry.emit()" />
        </div>
      } @else if (loading()) {
        <app-loading-state [message]="loadingMessage()" />
      } @else if (rows().length === 0) {
        <app-empty-state [title]="emptyTitle()" [message]="emptyMessage()">
          <ng-content select="[empty-action]" />
        </app-empty-state>
      } @else {
        <div class="table-responsive" style="overflow-x: auto;">
          <table class="table table-hover align-middle">
            <thead>
              <tr>
                @for (col of columns(); track col.key) {
                  <th
                    [style.inline-size]="col.width ?? null"
                    [class.text-center]="col.align === 'center'"
                    [class.text-end]="col.align === 'end'"
                  >
                    @if (col.sortable) {
                      <button
                        type="button"
                        class="btn btn-link btn-sm p-0 text-decoration-none text-reset fw-semibold d-inline-flex align-items-center gap-1"
                        (click)="onSort(col.key)"
                      >
                        <span>{{ col.label }}</span>
                        <i
                          class="bi small"
                          [class.bi-arrow-down-up]="sortBy() !== col.key"
                          [class.bi-sort-up]="sortBy() === col.key && sortDirection() === 'asc'"
                          [class.bi-sort-down]="sortBy() === col.key && sortDirection() === 'desc'"
                          aria-hidden="true"
                        ></i>
                      </button>
                    } @else {
                      <span>{{ col.label }}</span>
                    }
                  </th>
                }
                @if (actions().length > 0) {
                  <th class="text-end" style="inline-size: 120px;">Actions</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track trackRow($index, row)) {
                <tr>
                  @for (col of columns(); track col.key) {
                    <td
                      [class.text-center]="col.align === 'center'"
                      [class.text-end]="col.align === 'end'"
                    >
                      @if (getTemplate(col.key); as customTpl) {
                        <ng-container
                          *ngTemplateOutlet="customTpl; context: { $implicit: row, value: getValue(row, col) }"
                        />
                      } @else if (col.type === 'status') {
                        <app-status-badge [status]="asString(getValue(row, col))" />
                      } @else if (col.type === 'ltr') {
                        <span class="ltr-value">{{ getValue(row, col) }}</span>
                      } @else if (col.type === 'number') {
                        <span class="ltr-value fw-medium">{{ getValue(row, col) }}</span>
                      } @else if (col.type === 'date') {
                        <span class="ltr-value">{{ formatDate(getValue(row, col)) }}</span>
                      } @else {
                        <span>{{ getValue(row, col) }}</span>
                      }
                    </td>
                  }
                  @if (actions().length > 0) {
                    <td class="text-end">
                      <app-action-dropdown [row]="row" [actions]="actions()" />
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>

        @if (showPagination()) {
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 px-3 py-2 border-top bg-light">
            <div class="small text-muted">
              Showing <span class="ltr-value fw-medium">{{ startIndex() }}–{{ endIndex() }}</span> of
              <span class="ltr-value fw-medium">{{ totalCount() }}</span>
            </div>

            <nav aria-label="Table pagination">
              <ul class="pagination pagination-sm mb-0">
                <li class="page-item" [class.disabled]="page() <= 1">
                  <button
                    type="button"
                    class="page-link"
                    aria-label="Previous page"
                    (click)="changePage(page() - 1)"
                  >
                    <i class="bi bi-chevron-left bi-flip-rtl" aria-hidden="true"></i>
                  </button>
                </li>
                @for (p of pages(); track p) {
                  <li class="page-item" [class.active]="p === page()">
                    <button type="button" class="page-link ltr-value" (click)="changePage(p)">
                      {{ p }}
                    </button>
                  </li>
                }
                <li class="page-item" [class.disabled]="page() >= totalPages()">
                  <button
                    type="button"
                    class="page-link"
                    aria-label="Next page"
                    (click)="changePage(page() + 1)"
                  >
                    <i class="bi bi-chevron-right bi-flip-rtl" aria-hidden="true"></i>
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        }
      }
    </div>
  `,
})
export class DataTableComponent<T extends object> {
  @ContentChildren(TableCellDirective)
  private cellTemplates?: QueryList<TableCellDirective>;

  readonly columns = input.required<readonly TableColumn<T>[]>();
  readonly rows = input.required<readonly T[]>();
  readonly actions = input<readonly TableActionItem<T>[]>([]);
  readonly totalCount = input<number>(0);
  readonly page = input<number>(1);
  readonly pageSize = input<number>(10);
  readonly sortBy = input<string | undefined>(undefined);
  readonly sortDirection = input<SortDirection>('asc');
  readonly loading = input<boolean>(false);
  readonly loadingMessage = input<string>('Loading records...');
  readonly error = input<string | null>(null);
  readonly emptyTitle = input<string>('No records found');
  readonly emptyMessage = input<string>('Try adjusting your filters or create a new entry.');
  readonly showPagination = input<boolean>(true);
  readonly trackByKey = input<string>('id');

  readonly sortChange = output<{ sortBy: string; sortDirection: SortDirection }>();
  readonly pageChange = output<number>();
  readonly retry = output<void>();

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalCount() / Math.max(1, this.pageSize()))),
  );

  protected readonly pages = computed(() => {
    const total = this.totalPages();
    return Array.from({ length: total }, (_, idx) => idx + 1);
  });

  protected readonly startIndex = computed(() =>
    this.totalCount() === 0 ? 0 : (this.page() - 1) * this.pageSize() + 1,
  );

  protected readonly endIndex = computed(() =>
    Math.min(this.totalCount(), this.page() * this.pageSize()),
  );

  protected trackRow(index: number, row: T): unknown {
    const key = this.trackByKey();
    const record = row as Record<string, unknown>;
    return record[key] ?? index;
  }

  protected getTemplate(key: string): TemplateRef<unknown> | null {
    return this.cellTemplates?.find((item) => item.key() === key)?.template ?? null;
  }

  protected getValue(row: T, col: TableColumn<T>): unknown {
    if (col.formatter) {
      return col.formatter(row);
    }
    const record = row as Record<string, unknown>;
    return record[col.key] ?? '—';
  }

  protected asString(value: unknown): string {
    return String(value ?? '');
  }

  protected formatDate(value: unknown): string {
    if (!value) {
      return '—';
    }
    const date = new Date(String(value));
    if (Number.isNaN(date.getTime())) {
      return String(value);
    }
    return date.toISOString().slice(0, 10);
  }

  protected onSort(key: string): void {
    const nextDir: SortDirection =
      this.sortBy() === key && this.sortDirection() === 'asc' ? 'desc' : 'asc';
    this.sortChange.emit({ sortBy: key, sortDirection: nextDir });
  }

  protected changePage(nextPage: number): void {
    if (nextPage < 1 || nextPage > this.totalPages() || nextPage === this.page()) {
      return;
    }
    this.pageChange.emit(nextPage);
  }
}
