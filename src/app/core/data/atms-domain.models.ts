export type TripStatus = 'Draft' | 'Open' | 'Closed';
export type TripDepartmentStatus = 'Pending' | 'InProgress' | 'Completed';
export type CompanionRelationship = 'Spouse' | 'Child' | 'Parent' | 'Sibling' | 'Other';
export type AssignmentStatus = 'Registered' | 'Withdrawn';

export interface Department {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly isActive: boolean;
}

export interface SystemUser {
  readonly id: string;
  readonly username: string;
  readonly displayName: string;
  readonly employeeId: string;
  readonly email: string;
  readonly phone: string;
  readonly departmentId: string;
  readonly isEligibleCoordinator: boolean;
  readonly isActive: boolean;
}

export interface Trip {
  readonly id: string;
  readonly name: string;
  readonly year: number;
  readonly totalCapacity: number;
  readonly status: TripStatus;
  readonly description?: string;
  readonly createdAt: string;
}

export interface TripSummary extends Trip {
  readonly allocatedCapacity: number;
  readonly unallocatedCapacity: number;
  readonly primaryMemberCount: number;
  readonly companionCount: number;
  readonly totalTravelers: number;
  readonly remainingCapacity: number;
  readonly departmentCount: number;
  readonly completedDepartmentCount: number;
}

export interface TripDepartment {
  readonly id: string;
  readonly tripId: string;
  readonly departmentId: string;
  readonly allocatedCapacity: number;
  readonly coordinatorUserId: string | null;
  readonly status: TripDepartmentStatus;
  readonly description?: string;
  readonly createdAt: string;
}

export interface TripDepartmentSummary extends TripDepartment {
  readonly tripName: string;
  readonly tripYear: number;
  readonly tripStatus: TripStatus;
  readonly departmentName: string;
  readonly departmentCode: string;
  readonly coordinatorName: string | null;
  readonly coordinatorEmployeeId: string | null;
  readonly coordinatorEmail: string | null;
  readonly primaryMemberCount: number;
  readonly companionCount: number;
  readonly totalTravelers: number;
  readonly remainingCapacity: number;
}

export interface Companion {
  readonly id: string;
  readonly memberAssignmentId: string;
  readonly fullName: string;
  readonly relationship: CompanionRelationship;
  readonly phone?: string;
  readonly identityNumber?: string;
  readonly dateOfBirth?: string;
  readonly gender?: 'Male' | 'Female' | 'Prefer not to say';
}

export interface AssignmentDocument {
  readonly id: string;
  readonly memberAssignmentId: string;
  readonly fileName: string;
  readonly contentType: string;
  readonly extension: string;
  readonly fileSize: number;
  readonly uploadedOn: string;
  readonly uploadedBy: string;
  readonly previewUrl?: string;
}

export interface MemberAssignment {
  readonly id: string;
  readonly tripDepartmentId: string;
  readonly memberType: 'system' | 'external';
  readonly memberUserId: string | null;
  readonly memberName: string;
  readonly employeeId?: string;
  readonly email?: string;
  readonly phone?: string;
  readonly coordinatorUserId: string;
  readonly registrationDate: string;
  readonly status: AssignmentStatus;
  readonly notes?: string;
  readonly companions: readonly Companion[];
  readonly document: AssignmentDocument | null;
}

export interface MemberAssignmentView extends MemberAssignment {
  readonly tripId: string;
  readonly tripName: string;
  readonly tripYear: number;
  readonly tripStatus: TripStatus;
  readonly departmentId: string;
  readonly departmentName: string;
  readonly coordinatorName: string;
  readonly companionCount: number;
  readonly documentStatus: 'Available' | 'Missing';
}
