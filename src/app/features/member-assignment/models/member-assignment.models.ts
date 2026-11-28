import { CompanionRelationship } from '../../../core/data/atms-domain.models';
import { UploadedDocumentMeta } from '../../../shared/components/document-upload/document-upload.component';

export interface CompanionDraft {
  readonly localId: string;
  readonly fullName: string;
  readonly relationship: CompanionRelationship;
  readonly phone?: string;
  readonly identityNumber?: string;
  readonly dateOfBirth?: string;
  readonly gender?: 'Male' | 'Female' | 'Prefer not to say';
}

export interface CreateMemberAssignmentDto {
  readonly tripDepartmentId: string;
  readonly coordinatorUserId: string;
  readonly memberType: 'system' | 'external';
  readonly memberUserId: string | null;
  readonly memberName: string;
  readonly employeeId?: string;
  readonly email?: string;
  readonly phone?: string;
  readonly notes?: string;
  readonly companions: readonly Omit<CompanionDraft, 'localId'>[];
  readonly document: UploadedDocumentMeta | null;
}
