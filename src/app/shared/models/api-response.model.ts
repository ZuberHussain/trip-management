export interface ApiResponse<T> {
  readonly data: T;
  readonly message?: string;
  readonly succeeded: boolean;
}
