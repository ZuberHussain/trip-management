# Permissions and UI Authorization Plan

## 1. Core concept
Backend contains Users, Roles, Permissions, UserRoles, and RolePermissions. Permission codes are stable identifiers returned to frontend after login or through an authorized permission endpoint.

Frontend has one UI for all users. It conditionally displays navigation, pages, buttons, table actions, and components according to permission codes.

**Frontend visibility is not security. Backend must independently authorize every endpoint/action.**

## 2. Proposed permission codes
Treat these as draft codes. Confirm exact naming with backend before implementation.

### Dashboard
- `Dashboard.View`

### Trips
- `Trip.View`
- `Trip.Create`
- `Trip.Update`
- `Trip.Delete`
- `Trip.Open`
- `Trip.Close`

### Trip Department
- `TripDepartment.View`
- `TripDepartment.Create`
- `TripDepartment.Update`
- `TripDepartment.Delete`
- `TripDepartment.AssignCoordinator`

### Member assignment
- `MemberAssignment.View`
- `MemberAssignment.Create`
- `MemberAssignment.Update`
- `MemberAssignment.Delete`
- `MemberAssignment.ViewOwnDepartment` (possible scoped permission; confirm)
- `MemberAssignment.CompleteDepartment` (if department completion action is separate)

### Companions
- `Companion.View`
- `Companion.Create`
- `Companion.Update`
- `Companion.Delete`

### Documents
- `AssignmentDocument.View`
- `AssignmentDocument.Upload`
- `AssignmentDocument.Delete`
- `AssignmentDocument.Download`

### Trip details
- `TripDetails.View`

### Reports
- `TripReport.View`
- `TripReport.Generate`
- `TripReport.Export`

## 3. Permission service
Create a centralized PermissionService.
- Holds permission codes in a reactive signal.
- Supports `hasPermission(code)`.
- Supports `hasAnyPermission(codes)` and/or `hasAllPermissions(codes)`.
- Permission initialization/loading is explicit.
- Permissions are cleared on logout.
- No component should use scattered hard-coded permission strings; use constants.

Example (conceptual, not final implementation):
```ts
private readonly permissionCodes = signal<ReadonlySet<string>>(new Set());

hasPermission(code: PermissionCode): boolean {
  return this.permissionCodes().has(code);
}
```
Use computed signals in component for derived booleans where appropriate. Ensure checks are reactive if permission set changes; implementation should avoid calling a non-reactive getter outside signal tracking.

## 4. Permission directive
A reusable directive may support:
```html
<button *hasPermission="'Trip.Create'">Add Trip</button>
```
Directive hides/removes unauthorized element from DOM. Prefer one consistent implementation; don't duplicate permission logic in components.

## 5. Sidebar
Navigation configuration contains label, icon, route, permission code(s). Sidebar filters items using permission service. A user without permission must not see item.

## 6. Route guard
Routes define required permission. Guard blocks direct URL navigation without permission and redirects to an authorized fallback or access-denied page. Handle permissions still loading to avoid false denial.

## 7. Table actions
Each action definition includes:
- Label
- Icon
- Required permission
- Optional row/state predicate
- Handler
Action is shown only when permission passes and row state is valid.
Examples:
- Edit Trip: `Trip.Update` and not Closed (unless approved exception).
- Add Department: `TripDepartment.Create` and trip state permits setup.
- Open Trip: `Trip.Open` and trip is Draft and setup validation passes.
- Close Trip: `Trip.Close` and closure validation passes.
- Add assignment: `MemberAssignment.Create`, Trip Open, current coordinator scope valid.

## 8. UI state + permissions
Permission and business state both affect controls:
`Visible/Enabled = PermissionGranted AND BusinessStateAllowsAction`.
Do not use permission alone to decide whether an action is valid.

## 9. Mock permission testing
Create mock user scenarios:
- Admin: all draft permissions.
- Coordinator: only assigned department member assignment and view capabilities.
- Viewer: read-only.
Test:
- Sidebar filtering.
- Route guards/direct URL.
- Add/Edit/Open/Close actions.
- Assignment form visibility.
- Companion actions.
- Reports visibility/export.
- Permissions reset on logout.
Mock users are for frontend development only.
