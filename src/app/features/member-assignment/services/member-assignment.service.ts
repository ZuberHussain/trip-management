import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  MemberAssignment,
  SystemUser,
  TripDepartmentSummary,
} from '../../../core/data/atms-domain.models';
import { CreateMemberAssignmentDto } from '../models/member-assignment.models';
import { MEMBER_ASSIGNMENT_PROVIDER } from './member-assignment.provider';

@Injectable({ providedIn: 'root' })
export class MemberAssignmentService {
  private readonly provider = inject(MEMBER_ASSIGNMENT_PROVIDER);

  getCoordinators(): Observable<readonly SystemUser[]> {
    return this.provider.getCoordinators();
  }

  getSystemMembers(): Observable<readonly SystemUser[]> {
    return this.provider.getSystemMembers();
  }

  getCoordinatorTripDepartments(
    coordinatorUserId: string,
  ): Observable<readonly TripDepartmentSummary[]> {
    return this.provider.getCoordinatorTripDepartments(coordinatorUserId);
  }

  createAssignment(dto: CreateMemberAssignmentDto): Observable<MemberAssignment> {
    return this.provider.createAssignment(dto);
  }
}
