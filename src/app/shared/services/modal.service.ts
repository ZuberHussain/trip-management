import { Injectable, signal } from '@angular/core';

export interface ModalContext<T = unknown> {
  readonly id: string;
  readonly data: T;
}

/**
 * Manages programmatic modal state (e.g. companions viewer, confirmations).
 * Pages conditionally render inline modal components based on the active modal id.
 */
@Injectable({ providedIn: 'root' })
export class ModalService {
  private readonly openModals = signal<readonly ModalContext[]>([]);

  readonly open = this.openModals.asReadonly();

  openModal<T>(id: string, data: T): void {
    this.openModals.update((list) => {
      const existing = list.find((m) => m.id === id);
      if (existing) {
        return list.map((m) => (m.id === id ? { id, data } : m));
      }
      return [...list, { id, data }];
    });
  }

  closeModal(id: string): void {
    this.openModals.update((list) => list.filter((m) => m.id !== id));
  }

  closeAll(): void {
    this.openModals.set([]);
  }

  isOpen(id: string): boolean {
    return this.openModals().some((m) => m.id === id);
  }

  getModalData<T>(id: string): T | null {
    const found = this.openModals().find((m) => m.id === id);
    return (found?.data as T) ?? null;
  }
}
