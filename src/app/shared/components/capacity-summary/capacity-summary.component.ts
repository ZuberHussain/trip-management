import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-capacity-summary',
  standalone: true,
  template: `
    <div class="atms-card p-3">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
        <span class="fw-semibold small text-dark">{{ title() }}</span>
        <span class="small text-muted">
          Policy: <strong>{{ policyLabel() }}</strong>
        </span>
      </div>

      <div class="row g-2 mb-3">
        <div class="col-6 col-md">
          <div class="p-2 rounded border bg-light">
            <div class="atms-muted-label">Allocated</div>
            <div class="fw-semibold fs-6 ltr-value">{{ allocated() }}</div>
          </div>
        </div>
        <div class="col-6 col-md">
          <div class="p-2 rounded border bg-light">
            <div class="atms-muted-label">Primary Members</div>
            <div class="fw-semibold fs-6 ltr-value">{{ primaryCount() }}</div>
          </div>
        </div>
        <div class="col-6 col-md">
          <div class="p-2 rounded border bg-light">
            <div class="atms-muted-label">Companions</div>
            <div class="fw-semibold fs-6 ltr-value">{{ companionCount() }}</div>
          </div>
        </div>
        <div class="col-6 col-md">
          <div class="p-2 rounded border bg-light">
            <div class="atms-muted-label">Total Travelers</div>
            <div class="fw-semibold fs-6 ltr-value">{{ totalTravelers() }}</div>
          </div>
        </div>
        <div class="col-12 col-md">
          <div
            class="p-2 rounded border"
            [class.border-danger]="remaining() <= 0"
            [class.bg-light]="remaining() > 0"
          >
            <div class="atms-muted-label">Remaining Slots</div>
            <div
              class="fw-semibold fs-6 ltr-value"
              [class.text-danger]="remaining() <= 0"
              [class.text-success]="remaining() > 0"
            >
              {{ remaining() }}
            </div>
          </div>
        </div>
      </div>

      <div class="progress" style="block-size: 8px;" role="progressbar" [attr.aria-valuenow]="utilizationPercent()" aria-valuemin="0" aria-valuemax="100">
        <div
          class="progress-bar"
          [class.bg-danger]="utilizationPercent() >= 100"
          [class.bg-warning]="utilizationPercent() >= 80 && utilizationPercent() < 100"
          [class.bg-primary]="utilizationPercent() < 80"
          [style.inline-size.%]="utilizationPercent()"
        ></div>
      </div>
      <div class="d-flex justify-content-between small text-muted mt-1">
        <span>Occupancy: <span class="ltr-value">{{ occupiedCount() }} / {{ allocated() }}</span></span>
        <span class="ltr-value">{{ utilizationPercent() }}%</span>
      </div>
    </div>
  `,
})
export class CapacitySummaryComponent {
  readonly title = input<string>('Capacity Summary');
  readonly allocated = input.required<number>();
  readonly primaryCount = input.required<number>();
  readonly companionCount = input.required<number>();
  readonly countCompanionsInCapacity = input<boolean>(true);

  protected readonly totalTravelers = computed(() => this.primaryCount() + this.companionCount());
  protected readonly occupiedCount = computed(() =>
    this.countCompanionsInCapacity() ? this.totalTravelers() : this.primaryCount(),
  );
  protected readonly remaining = computed(() => Math.max(0, this.allocated() - this.occupiedCount()));
  protected readonly policyLabel = computed(() =>
    this.countCompanionsInCapacity() ? 'Total Travelers (Primary + Companions)' : 'Primary Members Only',
  );
  protected readonly utilizationPercent = computed(() => {
    const cap = this.allocated();
    if (cap <= 0) {
      return 0;
    }
    return Math.min(100, Math.round((this.occupiedCount() / cap) * 100));
  });
}
