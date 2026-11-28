import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  effect,
  input,
} from '@angular/core';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-chart-canvas',
  standalone: true,
  template: `
    <div class="position-relative" [style.block-size.px]="height()">
      <canvas #canvasEl [attr.aria-label]="ariaLabel()" role="img"></canvas>
    </div>
  `,
})
export class ChartCanvasComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvasEl', { static: true })
  private canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly config = input.required<ChartConfiguration<ChartType>>();
  readonly height = input<number>(250);
  readonly ariaLabel = input<string>('Statistics chart');

  private chart: Chart | null = null;
  private initialized = false;

  constructor() {
    effect(() => {
      const cfg = this.config();
      if (this.initialized) {
        this.renderChart(cfg);
      }
    });
  }

  ngAfterViewInit(): void {
    this.initialized = true;
    this.renderChart(this.config());
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
    this.chart = null;
  }

  private renderChart(cfg: ChartConfiguration<ChartType>): void {
    this.chart?.destroy();
    const ctx = this.canvasRef.nativeElement.getContext('2d');
    if (!ctx) {
      return;
    }
    this.chart = new Chart(ctx, cfg);
  }
}
