export type SortDirection = 'asc' | 'desc';

export interface PageRequest {
  readonly page: number;
  readonly pageSize: number;
  readonly sortBy?: string;
  readonly sortDirection?: SortDirection;
  readonly search?: string;
}
