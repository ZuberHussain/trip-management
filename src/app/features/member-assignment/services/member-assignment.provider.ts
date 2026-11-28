import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { APP_POLICY_CONFIG } from '../../../core/config/api.config';
import {
  MemberAssignment,
  SystemUser,
  TripDepartmentSummary,
} from '../../../core/data/atms-domain.models';
import { calculateRequestedSeats } from '../../../core/data/capacity.utils';
import { MockAtmsStore } from '../../../core/data/mock-atms.store';
import { CreateMemberAssignmentDto } from '../models/member-assignment.models';

export interface MemberAssignmentDataProvider {
  getCoordinators(): Observable<readonly SystemUser[]>;
  getSystemMembers(): Observable<readonly SystemUser[]>;
  getCoordinatorTripDepartments(coordinatorUserId: string): Observable<readonly TripDepartmentSummary[]>;
  createAssignment(dto: CreateMemberAssignmentDto): Observable<MemberAssignment>;
}

export const MEMBER_ASSIGNMENT_PROVIDER = new InjectionToken<MemberAssignmentDataProvider>(
  'MEMBER_ASSIGNMENT_PROVIDER',
  {
    providedIn: 'root',
    factory: () => inject(MockMemberAssignmentProvider),
  },
);

@Injectable({ providedIn: 'root' })
export class MockMemberAssignmentProvider implements MemberAssignmentDataProvider {
  private readonly store = inject(MockAtmsStore);
  private readonly policy = inject(APP_POLICY_CONFIG);
  private readonly authService = inject(AuthService);

  getCoordinators(): Observable<readonly SystemUser[]> {
    return of(
      this.store.users().filter((u) => u.isActive && u.isEligibleCoordinator),
    ).pipe(delay(80));
  }

  getSystemMembers(): Observable<readonly SystemUser[]> {
    return of(this.store.users().filter((u) => u.isActive)).pipe(delay(80));
  }

  getCoordinatorTripDepartments(
    coordinatorUserId: string,
  ): Observable<readonly TripDepartmentSummary[]> {
    const items = this.store
      .tripDepartmentSummaries()
      .filter((td) => td.coordinatorUserId === coordinatorUserId);
    return of(items).pipe(delay(120));
  }

  createAssignment(dto: CreateMemberAssignmentDto): Observable<MemberAssignment> {
    const td = this.store
      .tripDepartmentSummaries()
      .find((item) => item.id === dto.tripDepartmentId);

    if (!td) {
      return throwError(() => new Error('Selected Trip Department was not found.'));
    }
    if (td.tripStatus !== 'Open') {
      return throwError(() => new Error('Registrations are only allowed when Trip status is Open.'));
    }
    if (td.status === 'Completed') {
      return throwError(() => new Error('Selected department is already marked Completed.'));
    }
    if (td.coordinatorUserId !== dto.coordinatorUserId) {
      return throwError(
        () => new Error('Selected coordinator is not assigned to this Trip Department.'),
      );
    }
    if (dto.companions.length > this.policy.maxCompanionsPerAssignment) {
      return throwError(
        () =>
          new Error(
            `Maximum of ${this.policy.maxCompanionsPerAssignment} companions is allowed per primary member.`,
          ),
      );
    }
    if (this.policy.requireDocumentOnAssignment && !dto.document) {
      return throwError(() => new Error('A supporting PDF document is required.'));
    }

    if (dto.memberType === 'system' && dto.memberUserId) {
      const duplicate = this.store
        .activeAssignments()
        .some(
          (a) =>
            a.tripDepartmentId === dto.tripDepartmentId && a.memberUserId === dto.memberUserId,
        );
      if (duplicate) {
        return throwError(
          () => new Error('This member is already registered in the selected Trip Department.'),
        );
      }
    }

    const requestedSeats = calculateRequestedSeats(
      dto.companions.length,
      this.policy.capacityPolicy,
    );
    if (requestedSeats > td.remainingCapacity) {
      return throwError(
        () =>
          new Error(
            `Insufficient department capacity: requested ${requestedSeats} slot(s), remaining ${td.remainingCapacity}.`,
          ),
      );
    }

    const assignmentId = this.store.nextId('asg');
    const now = new Date().toISOString();
    const uploader = this.authService.currentUser()?.displayName ?? 'Coordinator';

    const created: MemberAssignment = {
      id: assignmentId,
      tripDepartmentId: dto.tripDepartmentId,
      memberType: dto.memberType,
      memberUserId: dto.memberType === 'system' ? dto.memberUserId : null,
      memberName: dto.memberName.trim(),
      employeeId: dto.employeeId?.trim() || undefined,
      email: dto.email?.trim() || undefined,
      phone: dto.phone?.trim() || undefined,
      coordinatorUserId: dto.coordinatorUserId,
      registrationDate: now,
      status: 'Registered',
      notes: dto.notes?.trim() || undefined,
      companions: dto.companions.map((c) => this.store.createCompanionRecord(assignmentId, c)),
      document: dto.document
        ? this.store.createDocumentRecord(assignmentId, {
            fileName: dto.document.fileName,
            contentType: dto.document.contentType,
            extension: dto.document.extension,
            fileSize: dto.document.fileSize,
            uploadedOn: now,
            uploadedBy: uploader,
            previewUrl: dto.document.previewUrl,
          })
        : null,
    };

    this.store.assignments.update((list) => [created, ...list]);

    // Auto-transition department Pending -> InProgress upon first registration
    if (td.status === 'Pending') {
      this.store.tripDepartments.update((list) =>
        list.map((item) => (item.id === td.id ? { ...item, status: 'InProgress' } : item)),
      );
    }

    return of(created).pipe(delay(180));
  }
}
