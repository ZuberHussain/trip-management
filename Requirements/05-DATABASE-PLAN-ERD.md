# Database Plan and Conceptual ERD

Backend database is planned for SQL Server with EF Core. This is a conceptual model only; confirm member identity, capacity policy, coordinator cardinality, companion fields, and document storage before finalizing schema.

## 1. Entities

### Users
System accounts, including coordinators and members if member identity is system-based.
Draft fields: Id, Username, DisplayName, EmployeeId (optional), Email/Phone (optional), IsActive, auditing.

### Roles
Id, Name, Description, IsActive.

### Permissions
Id, Code, Name, Description, IsActive.
Permission Code is the stable frontend/backend identifier.

### UserRoles
UserId, RoleId. Many-to-many.

### RolePermissions
RoleId, PermissionId. Many-to-many.

### Trips
Id, Name, Year, TotalCapacity, Status (Draft/Open/Closed), Description, auditing.

### Departments
Id, Name, Code, IsActive, auditing.

### TripDepartments
Id, TripId, DepartmentId, AllocatedCapacity, CoordinatorUserId (if one coordinator only; otherwise use coordinator-assignment junction table), Status (Pending/InProgress/Completed), auditing.
Unique constraint proposed on (TripId, DepartmentId), subject to policy.

### MemberAssignments
Id, TripDepartmentId, MemberUserId nullable (for external member option), MemberName/external fields if external member support approved, registration date/status, auditing.
If members must always be system users, MemberUserId should be required and external name fields omitted.

### Companions
Id, MemberAssignmentId, FullName, Relationship, optional contact/date-of-birth/gender/identity fields, auditing.
Maximum four companions enforced by domain/backend and frontend.

### AssignmentDocuments
Id, MemberAssignmentId, FileName, ContentType, Extension, FileSize, StorageReference, UploadedOn, UploadedBy.
Store file in storage provider; database stores metadata and reference, unless a different approved storage strategy is chosen.

### AuditLogs (optional dedicated table)
Id, EntityType, EntityId, Action, UserId, Timestamp, details (with sensitive-data considerations).
Auditing strategy to be determined.

## 2. ERD
```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : included

    TRIPS ||--o{ TRIP_DEPARTMENTS : contains
    DEPARTMENTS ||--o{ TRIP_DEPARTMENTS : allocated
    USERS ||--o{ TRIP_DEPARTMENTS : coordinates

    TRIP_DEPARTMENTS ||--o{ MEMBER_ASSIGNMENTS : contains
    USERS ||--o{ MEMBER_ASSIGNMENTS : registered_member

    MEMBER_ASSIGNMENTS ||--o{ COMPANIONS : includes
    MEMBER_ASSIGNMENTS ||--o{ ASSIGNMENT_DOCUMENTS : has
```

## 3. Capacity rules and formulas (pending decision)
Trip capacity allocation:
`Trip Unallocated = Trip Total Capacity - Sum(TripDepartment AllocatedCapacity)`

If companions count against allocated capacity:
`Department Occupied = PrimaryMembers + Companions`
`Department Remaining = AllocatedCapacity - Department Occupied`
`Trip Occupied = Sum(Department Occupied)`
`Trip Traveler Remaining = Trip TotalCapacity - Trip Occupied` (assuming capacity allocations and occupancy are consistent)

If allocation is primary-member-only:
`Department Primary Remaining = AllocatedCapacity - PrimaryMembers`
Companions may be additional travelers; Trip TotalCapacity semantics must be clarified. Avoid using a single ambiguous `Remaining` field.

## 4. Constraints and invariants to consider
- Trip year unique according to organizational policy (possibly year alone, or year + trip type).
- Total capacity positive.
- Department allocation positive.
- Sum allocations cannot exceed trip total capacity.
- One department allocation per trip unless multiple allocations are explicitly permitted.
- Coordinator must be active/eligible.
- Coordinator assignment scope is checked server-side.
- Member assignment requires Trip Open.
- Member assignment must belong to selected Trip Department.
- Duplicate member assignment prevention policy must be defined (same trip? same department?).
- Companions max four per primary assignment.
- Document type and size restrictions.
- Closed trip is locked.
- Completion and closing rules defined before backend implementation.
- Use transactional persistence for member assignment + companions + document metadata.

## 5. Delete and update policy
Prefer soft-delete/archive or withdrawal for business records if audit/report history matters. Define behavior before adding UI Delete actions. Trip and closed-trip data should not be destructively removed casually.

## 6. Backend DDD aggregate proposal (later)
- Trip aggregate: Trip Year status, capacity, department allocation invariants (depending on consistency strategy).
- TripDepartment aggregate: department allocation, coordinator, registration scope/status.
- MemberAssignment aggregate: primary member, companions collection, document metadata association.
- User/Role/Permission identity/auth model may be managed separately.
Avoid prematurely deciding aggregate boundaries until use cases and consistency requirements are analyzed.
