import { Injectable, signal } from '@angular/core';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  readonly id: number;
  readonly title: string;
  readonly message: string;
  readonly variant: ToastVariant;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private nextId = 1;
  private readonly toastsSignal = signal<readonly ToastMessage[]>([]);

  readonly toasts = this.toastsSignal.asReadonly();

  showSuccess(message: string, title = 'Success'): void {
    this.push('success', title, message);
  }

  showError(message: string, title = 'Error'): void {
    this.push('error', title, message, 6000);
  }

  showWarning(message: string, title = 'Warning'): void {
    this.push('warning', title, message, 5000);
  }

  showInfo(message: string, title = 'Notice'): void {
    this.push('info', title, message);
  }

  dismiss(id: number): void {
    this.toastsSignal.update((items) => items.filter((item) => item.id !== id));
  }

  private push(variant: ToastVariant, title: string, message: string, durationMs = 4000): void {
    const id = this.nextId++;
    this.toastsSignal.update((items) => [...items, { id, title, message, variant }]);

    if (durationMs > 0) {
      setTimeout(() => this.dismiss(id), durationMs);
    }
  }
}
