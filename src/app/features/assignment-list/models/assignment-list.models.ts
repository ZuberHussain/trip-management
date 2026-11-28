import { PageRequest } from '../../../shared/models/page-request.model';

export interface AssignmentListQueryRequest extends PageRequest {
  readonly tripId?: string | null;
  readonly departmentId?: string | null;
  readonly search?: string;
}

export interface AssignmentListFilters {
  readonly tripId: string | null;
  readonly departmentId: string | null;
  readonly search: string;
}

export const EMPTY_ASSIGNMENT_LIST_FILTERS: AssignmentListFilters = {
  tripId: null,
  departmentId: null,
  search: '',
};
