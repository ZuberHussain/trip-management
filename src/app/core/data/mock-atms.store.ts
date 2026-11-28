import { Injectable, computed, inject, signal } from '@angular/core';
import { APP_POLICY_CONFIG } from '../config/api.config';
import {
  AssignmentDocument,
  Companion,
  Department,
  MemberAssignment,
  MemberAssignmentView,
  SystemUser,
  Trip,
  TripDepartment,
  TripDepartmentSummary,
  TripSummary,
} from './atms-domain.models';
import { calculateOccupiedCapacity, calculateRemainingCapacity } from './capacity.utils';

const INITIAL_DEPARTMENTS: readonly Department[] = [
  { id: 'dept-eng', code: 'ENG', name: 'Engineering', isActive: true },
  { id: 'dept-it', code: 'IT', name: 'Information Technology', isActive: true },
  { id: 'dept-hr', code: 'HR', name: 'Human Resources', isActive: true },
  { id: 'dept-fin', code: 'FIN', name: 'Finance & Audit', isActive: true },
  { id: 'dept-ops', code: 'OPS', name: 'Operations', isActive: true },
  { id: 'dept-mkt', code: 'MKT', name: 'Marketing & Communications', isActive: true },
];

const INITIAL_USERS: readonly SystemUser[] = [
  {
    id: 'usr-admin-01',
    username: 'admin.ops',
    displayName: 'Claire Bennett',
    employeeId: 'EMP-1001',
    email: 'claire.bennett@enterprise.example',
    phone: '+1-555-0101',
    departmentId: 'dept-ops',
    isEligibleCoordinator: true,
    isActive: true,
  },
  {
    id: 'usr-coord-01',
    username: 'coord.eng',
    displayName: 'Daniel Carter',
    employeeId: 'EMP-2041',
    email: 'daniel.carter@enterprise.example',
    phone: '+1-555-0141',
    departmentId: 'dept-eng',
    isEligibleCoordinator: true,
    isActive: true,
  },
  {
    id: 'usr-coord-02',
    username: 'coord.hr',
    displayName: 'Hannah Reed',
    employeeId: 'EMP-2088',
    email: 'hannah.reed@enterprise.example',
    phone: '+1-555-0188',
    departmentId: 'dept-hr',
    isEligibleCoordinator: true,
    isActive: true,
  },
  {
    id: 'usr-viewer-01',
    username: 'viewer.audit',
    displayName: 'Morgan Lee',
    employeeId: 'EMP-3012',
    email: 'morgan.lee@enterprise.example',
    phone: '+1-555-0112',
    departmentId: 'dept-fin',
    isEligibleCoordinator: false,
    isActive: true,
  },
  {
    id: 'usr-emp-01',
    username: 'j.taylor',
    displayName: 'Jordan Taylor',
    employeeId: 'EMP-4010',
    email: 'jordan.taylor@enterprise.example',
    phone: '+1-555-0210',
    departmentId: 'dept-eng',
    isEligibleCoordinator: false,
    isActive: true,
  },
  {
    id: 'usr-emp-02',
    username: 's.patel',
    displayName: 'Samira Patel',
    employeeId: 'EMP-4015',
    email: 'samira.patel@enterprise.example',
    phone: '+1-555-0215',
    departmentId: 'dept-eng',
    isEligibleCoordinator: true,
    isActive: true,
  },
  {
    id: 'usr-emp-03',
    username: 'l.brooks',
    displayName: 'Liam Brooks',
    employeeId: 'EMP-4022',
    email: 'liam.brooks@enterprise.example',
    phone: '+1-555-0222',
    departmentId: 'dept-it',
    isEligibleCoordinator: false,
    isActive: true,
  },
  {
    id: 'usr-emp-04',
    username: 'n.foster',
    displayName: 'Natalie Foster',
    employeeId: 'EMP-4031',
    email: 'natalie.foster@enterprise.example',
    phone: '+1-555-0231',
    departmentId: 'dept-it',
    isEligibleCoordinator: true,
    isActive: true,
  },
  {
    id: 'usr-emp-05',
    username: 'd.kim',
    displayName: 'David Kim',
    employeeId: 'EMP-4044',
    email: 'david.kim@enterprise.example',
    phone: '+1-555-0244',
    departmentId: 'dept-hr',
    isEligibleCoordinator: false,
    isActive: true,
  },
  {
    id: 'usr-emp-06',
    username: 'r.chen',
    displayName: 'Rachel Chen',
    employeeId: 'EMP-4058',
    email: 'rachel.chen@enterprise.example',
    phone: '+1-555-0258',
    departmentId: 'dept-fin',
    isEligibleCoordinator: true,
    isActive: true,
  },
  {
    id: 'usr-emp-07',
    username: 'o.grant',
    displayName: 'Owen Grant',
    employeeId: 'EMP-4069',
    email: 'owen.grant@enterprise.example',
    phone: '+1-555-0269',
    departmentId: 'dept-ops',
    isEligibleCoordinator: true,
    isActive: true,
  },
  {
    id: 'usr-emp-08',
    username: 'e.wright',
    displayName: 'Elena Wright',
    employeeId: 'EMP-4075',
    email: 'elena.wright@enterprise.example',
    phone: '+1-555-0275',
    departmentId: 'dept-mkt',
    isEligibleCoordinator: true,
    isActive: true,
  },
];

const INITIAL_TRIPS: readonly Trip[] = [
  {
    id: 'trip-2026',
    name: 'Annual Coastal Retreat 2026',
    year: 2026,
    totalCapacity: 120,
    status: 'Open',
    description: 'Primary annual employee and family retreat at Coastal Resort.',
    createdAt: '2026-01-15T08:30:00Z',
  },
  {
    id: 'trip-2027',
    name: 'Annual Innovation & Heritage Trip 2027',
    year: 2027,
    totalCapacity: 80,
    status: 'Draft',
    description: 'Upcoming annual trip currently in department capacity planning.',
    createdAt: '2026-10-05T10:00:00Z',
  },
  {
    id: 'trip-2025',
    name: 'Annual Mountain Retreat 2025',
    year: 2025,
    totalCapacity: 60,
    status: 'Closed',
    description: 'Completed and audited prior year trip.',
    createdAt: '2025-01-10T09:00:00Z',
  },
];

const INITIAL_TRIP_DEPARTMENTS: readonly TripDepartment[] = [
  {
    id: 'td-2026-eng',
    tripId: 'trip-2026',
    departmentId: 'dept-eng',
    allocatedCapacity: 35,
    coordinatorUserId: 'usr-coord-01',
    status: 'InProgress',
    description: 'Engineering department allocation',
    createdAt: '2026-01-16T09:00:00Z',
  },
  {
    id: 'td-2026-it',
    tripId: 'trip-2026',
    departmentId: 'dept-it',
    allocatedCapacity: 25,
    coordinatorUserId: 'usr-coord-01',
    status: 'InProgress',
    description: 'IT infrastructure and security staff',
    createdAt: '2026-01-16T09:15:00Z',
  },
  {
    id: 'td-2026-hr',
    tripId: 'trip-2026',
    departmentId: 'dept-hr',
    allocatedCapacity: 20,
    coordinatorUserId: 'usr-coord-02',
    status: 'InProgress',
    description: 'HR & People Operations allocation',
    createdAt: '2026-01-17T10:00:00Z',
  },
  {
    id: 'td-2026-fin',
    tripId: 'trip-2026',
    departmentId: 'dept-fin',
    allocatedCapacity: 20,
    coordinatorUserId: 'usr-coord-02',
    status: 'Pending',
    description: 'Finance & Audit allocation',
    createdAt: '2026-01-18T11:30:00Z',
  },
  {
    id: 'td-2027-eng',
    tripId: 'trip-2027',
    departmentId: 'dept-eng',
    allocatedCapacity: 30,
    coordinatorUserId: 'usr-coord-01',
    status: 'Pending',
    description: 'Draft planning allocation',
    createdAt: '2026-10-06T09:00:00Z',
  },
  {
    id: 'td-2027-ops',
    tripId: 'trip-2027',
    departmentId: 'dept-ops',
    allocatedCapacity: 15,
    coordinatorUserId: null,
    status: 'Pending',
    description: 'Awaiting coordinator assignment',
    createdAt: '2026-10-06T09:20:00Z',
  },
  {
    id: 'td-2025-eng',
    tripId: 'trip-2025',
    departmentId: 'dept-eng',
    allocatedCapacity: 25,
    coordinatorUserId: 'usr-coord-01',
    status: 'Completed',
    createdAt: '2025-01-12T08:00:00Z',
  },
  {
    id: 'td-2025-hr',
    tripId: 'trip-2025',
    departmentId: 'dept-hr',
    allocatedCapacity: 20,
    coordinatorUserId: 'usr-coord-02',
    status: 'Completed',
    createdAt: '2025-01-12T08:15:00Z',
  },
  {
    id: 'td-2025-fin',
    tripId: 'trip-2025',
    departmentId: 'dept-fin',
    allocatedCapacity: 15,
    coordinatorUserId: 'usr-emp-06',
    status: 'Completed',
    createdAt: '2025-01-12T08:30:00Z',
  },
];

const INITIAL_ASSIGNMENTS: readonly MemberAssignment[] = [
  {
    id: 'asg-101',
    tripDepartmentId: 'td-2026-eng',
    memberType: 'system',
    memberUserId: 'usr-emp-01',
    memberName: 'Jordan Taylor',
    employeeId: 'EMP-4010',
    email: 'jordan.taylor@enterprise.example',
    phone: '+1-555-0210',
    coordinatorUserId: 'usr-coord-01',
    registrationDate: '2026-02-02T10:15:00Z',
    status: 'Registered',
    companions: [
      {
        id: 'cmp-101-1',
        memberAssignmentId: 'asg-101',
        fullName: 'Avery Taylor',
        relationship: 'Spouse',
        phone: '+1-555-0911',
        identityNumber: 'ID-88421',
      },
      {
        id: 'cmp-101-2',
        memberAssignmentId: 'asg-101',
        fullName: 'Noah Taylor',
        relationship: 'Child',
        dateOfBirth: '2016-05-14',
      },
    ],
    document: {
      id: 'doc-101',
      memberAssignmentId: 'asg-101',
      fileName: 'jordan_taylor_trip_form.pdf',
      contentType: 'application/pdf',
      extension: '.pdf',
      fileSize: 412800,
      uploadedOn: '2026-02-02T10:15:00Z',
      uploadedBy: 'Daniel Carter',
    },
  },
  {
    id: 'asg-102',
    tripDepartmentId: 'td-2026-eng',
    memberType: 'system',
    memberUserId: 'usr-emp-02',
    memberName: 'Samira Patel',
    employeeId: 'EMP-4015',
    email: 'samira.patel@enterprise.example',
    phone: '+1-555-0215',
    coordinatorUserId: 'usr-coord-01',
    registrationDate: '2026-02-04T14:20:00Z',
    status: 'Registered',
    companions: [
      {
        id: 'cmp-102-1',
        memberAssignmentId: 'asg-102',
        fullName: 'Rohan Patel',
        relationship: 'Spouse',
        phone: '+1-555-0920',
      },
      {
        id: 'cmp-102-2',
        memberAssignmentId: 'asg-102',
        fullName: 'Maya Patel',
        relationship: 'Child',
        dateOfBirth: '2018-09-21',
      },
      {
        id: 'cmp-102-3',
        memberAssignmentId: 'asg-102',
        fullName: 'Zara Patel',
        relationship: 'Child',
        dateOfBirth: '2021-01-11',
      },
    ],
    document: {
      id: 'doc-102',
      memberAssignmentId: 'asg-102',
      fileName: 'samira_patel_approval.pdf',
      contentType: 'application/pdf',
      extension: '.pdf',
      fileSize: 528900,
      uploadedOn: '2026-02-04T14:20:00Z',
      uploadedBy: 'Daniel Carter',
    },
  },
  {
    id: 'asg-103',
    tripDepartmentId: 'td-2026-it',
    memberType: 'system',
    memberUserId: 'usr-emp-03',
    memberName: 'Liam Brooks',
    employeeId: 'EMP-4022',
    email: 'liam.brooks@enterprise.example',
    phone: '+1-555-0222',
    coordinatorUserId: 'usr-coord-01',
    registrationDate: '2026-02-06T09:40:00Z',
    status: 'Registered',
    companions: [],
    document: {
      id: 'doc-103',
      memberAssignmentId: 'asg-103',
      fileName: 'liam_brooks_signed.pdf',
      contentType: 'application/pdf',
      extension: '.pdf',
      fileSize: 215400,
      uploadedOn: '2026-02-06T09:40:00Z',
      uploadedBy: 'Daniel Carter',
    },
  },
  {
    id: 'asg-104',
    tripDepartmentId: 'td-2026-hr',
    memberType: 'system',
    memberUserId: 'usr-emp-05',
    memberName: 'David Kim',
    employeeId: 'EMP-4044',
    email: 'david.kim@enterprise.example',
    phone: '+1-555-0244',
    coordinatorUserId: 'usr-coord-02',
    registrationDate: '2026-02-07T11:05:00Z',
    status: 'Registered',
    companions: [
      {
        id: 'cmp-104-1',
        memberAssignmentId: 'asg-104',
        fullName: 'Grace Kim',
        relationship: 'Spouse',
      },
    ],
    document: {
      id: 'doc-104',
      memberAssignmentId: 'asg-104',
      fileName: 'david_kim_registration.pdf',
      contentType: 'application/pdf',
      extension: '.pdf',
      fileSize: 309100,
      uploadedOn: '2026-02-07T11:05:00Z',
      uploadedBy: 'Hannah Reed',
    },
  },
  {
    id: 'asg-201',
    tripDepartmentId: 'td-2025-eng',
    memberType: 'system',
    memberUserId: 'usr-emp-01',
    memberName: 'Jordan Taylor',
    employeeId: 'EMP-4010',
    email: 'jordan.taylor@enterprise.example',
    phone: '+1-555-0210',
    coordinatorUserId: 'usr-coord-01',
    registrationDate: '2025-02-10T10:00:00Z',
    status: 'Registered',
    companions: [
      {
        id: 'cmp-201-1',
        memberAssignmentId: 'asg-201',
        fullName: 'Avery Taylor',
        relationship: 'Spouse',
      },
    ],
    document: {
      id: 'doc-201',
      memberAssignmentId: 'asg-201',
      fileName: '2025_jordan_taylor.pdf',
      contentType: 'application/pdf',
      extension: '.pdf',
      fileSize: 280000,
      uploadedOn: '2025-02-10T10:00:00Z',
      uploadedBy: 'Daniel Carter',
    },
  },
  {
    id: 'asg-202',
    tripDepartmentId: 'td-2025-hr',
    memberType: 'external',
    memberUserId: null,
    memberName: 'Lucas Martin',
    employeeId: 'EXT-9004',
    email: 'lucas.martin@partner.example',
    phone: '+1-555-0904',
    coordinatorUserId: 'usr-coord-02',
    registrationDate: '2025-02-11T15:30:00Z',
    status: 'Registered',
    companions: [],
    document: null,
  },
];

@Injectable({ providedIn: 'root' })
export class MockAtmsStore {
  private readonly policy = inject(APP_POLICY_CONFIG);

  readonly departments = signal<readonly Department[]>(INITIAL_DEPARTMENTS);
  readonly users = signal<readonly SystemUser[]>(INITIAL_USERS);
  readonly trips = signal<readonly Trip[]>(INITIAL_TRIPS);
  readonly tripDepartments = signal<readonly TripDepartment[]>(INITIAL_TRIP_DEPARTMENTS);
  readonly assignments = signal<readonly MemberAssignment[]>(INITIAL_ASSIGNMENTS);

  readonly activeAssignments = computed(() =>
    this.assignments().filter((a) => a.status === 'Registered'),
  );

  readonly tripDepartmentSummaries = computed<readonly TripDepartmentSummary[]>(() => {
    const tripsMap = new Map(this.trips().map((t) => [t.id, t]));
    const deptsMap = new Map(this.departments().map((d) => [d.id, d]));
    const usersMap = new Map(this.users().map((u) => [u.id, u]));
    const assignments = this.activeAssignments();

    return this.tripDepartments().map((td) => {
      const trip = tripsMap.get(td.tripId);
      const dept = deptsMap.get(td.departmentId);
      const coordinator = td.coordinatorUserId ? usersMap.get(td.coordinatorUserId) : undefined;
      const tdAssignments = assignments.filter((a) => a.tripDepartmentId === td.id);
      const primaryMemberCount = tdAssignments.length;
      const companionCount = tdAssignments.reduce((acc, a) => acc + a.companions.length, 0);
      const totalTravelers = primaryMemberCount + companionCount;
      const remainingCapacity = calculateRemainingCapacity(
        td.allocatedCapacity,
        primaryMemberCount,
        companionCount,
        this.policy.capacityPolicy,
      );

      return {
        ...td,
        tripName: trip?.name ?? 'Unknown Trip',
        tripYear: trip?.year ?? 0,
        tripStatus: trip?.status ?? 'Draft',
        departmentName: dept?.name ?? 'Unknown Department',
        departmentCode: dept?.code ?? '—',
        coordinatorName: coordinator?.displayName ?? null,
        coordinatorEmployeeId: coordinator?.employeeId ?? null,
        coordinatorEmail: coordinator?.email ?? null,
        primaryMemberCount,
        companionCount,
        totalTravelers,
        remainingCapacity,
      };
    });
  });

  readonly tripSummaries = computed<readonly TripSummary[]>(() => {
    const tdSummaries = this.tripDepartmentSummaries();
    return this.trips().map((trip) => {
      const linked = tdSummaries.filter((td) => td.tripId === trip.id);
      const allocatedCapacity = linked.reduce((acc, td) => acc + td.allocatedCapacity, 0);
      const primaryMemberCount = linked.reduce((acc, td) => acc + td.primaryMemberCount, 0);
      const companionCount = linked.reduce((acc, td) => acc + td.companionCount, 0);
      const totalTravelers = primaryMemberCount + companionCount;
      const occupied = calculateOccupiedCapacity(
        primaryMemberCount,
        companionCount,
        this.policy.capacityPolicy,
      );

      return {
        ...trip,
        allocatedCapacity,
        unallocatedCapacity: Math.max(0, trip.totalCapacity - allocatedCapacity),
        primaryMemberCount,
        companionCount,
        totalTravelers,
        remainingCapacity: Math.max(0, trip.totalCapacity - occupied),
        departmentCount: linked.length,
        completedDepartmentCount: linked.filter((td) => td.status === 'Completed').length,
      };
    });
  });

  readonly assignmentViews = computed<readonly MemberAssignmentView[]>(() => {
    const tdMap = new Map(this.tripDepartmentSummaries().map((td) => [td.id, td]));
    const usersMap = new Map(this.users().map((u) => [u.id, u]));

    return this.assignments().map((assignment) => {
      const td = tdMap.get(assignment.tripDepartmentId);
      const coord = usersMap.get(assignment.coordinatorUserId);
      return {
        ...assignment,
        tripId: td?.tripId ?? '',
        tripName: td?.tripName ?? 'Unknown Trip',
        tripYear: td?.tripYear ?? 0,
        tripStatus: td?.tripStatus ?? 'Draft',
        departmentId: td?.departmentId ?? '',
        departmentName: td?.departmentName ?? 'Unknown Department',
        coordinatorName: coord?.displayName ?? td?.coordinatorName ?? 'Unknown Coordinator',
        companionCount: assignment.companions.length,
        documentStatus: assignment.document ? 'Available' : 'Missing',
      };
    });
  });

  nextId(prefix: string): string {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  createCompanionRecord(
    assignmentId: string,
    input: Omit<Companion, 'id' | 'memberAssignmentId'>,
  ): Companion {
    return {
      ...input,
      id: this.nextId('cmp'),
      memberAssignmentId: assignmentId,
    };
  }

  createDocumentRecord(
    assignmentId: string,
    doc: Omit<AssignmentDocument, 'id' | 'memberAssignmentId'>,
  ): AssignmentDocument {
    return {
      ...doc,
      id: this.nextId('doc'),
      memberAssignmentId: assignmentId,
    };
  }
}
