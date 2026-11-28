import { Injectable, signal } from '@angular/core';

/**
 * Abstracts auth token storage for future backend JWT/session integration.
 */
@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly tokenSignal = signal<string | null>(null);

  readonly token = this.tokenSignal.asReadonly();

  getToken(): string | null {
    return this.tokenSignal();
  }

  setToken(token: string | null): void {
    this.tokenSignal.set(token);
  }

  clear(): void {
    this.tokenSignal.set(null);
  }
}
