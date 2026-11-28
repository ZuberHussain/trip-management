import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export interface ApiErrorDetail {
  readonly status: number;
  readonly message: string;
  readonly errors?: Record<string, string[]>;
}

/**
 * Normalizes HTTP error responses into a predictable ApiErrorDetail shape.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const normalized: ApiErrorDetail = {
        status: error.status,
        message:
          (typeof error.error === 'object' && error.error?.message) ||
          error.message ||
          'An unexpected network error occurred.',
        errors: typeof error.error === 'object' ? error.error?.errors : undefined,
      };
      return throwError(() => normalized);
    }),
  );
};
