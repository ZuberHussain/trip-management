# Product Requirements Document (PRD)

## 1. Product overview
Annual Trip Management System (ATMS) manages yearly trips: trip setup, department capacity allocation, coordinator assignment, member registration, companion management, document upload, progress monitoring, trip closure, and reports.

## 2. Goals
- Manage each annual Trip Year independently.
- Allocate trip capacity to departments.
- Assign a coordinator to each Trip Department.
- Allow authorized coordinators to register members only in departments they coordinate.
- Add up to four companions to each primary member.
- Attach a document (PDF initially) to an assignment.
- Monitor progress and capacity.
- Close a trip and produce reports.
- Provide a single application UI with permission-driven navigation and actions.

## 3. Language and direction requirements
- All UI text, labels, navigation, validation, empty states, tooltips, confirmation messages, and mock content are in English.
- Application layout and interaction direction is RTL for Arabic client use.
- Do not add Arabic UI text or bilingual labels unless explicitly requested later.
- RTL is a global requirement, not a page-specific theme option.

## 4. Non-goals for initial frontend
- Actual travel booking, payment, itinerary, accommodation, or transport management.
- Notification delivery; topbar notification icon can be a placeholder for a later feature.
- Backend implementation during frontend-first phase.
- Real report generation engine initially; build report selection UI and preview/download placeholders.

## 5. Roles
Roles are examples. The backend role/permission configuration will ultimately determine actual permissions.
- Administrator: manage trips, allocations, coordinators, assignments, details, closure, reports.
- Coordinator: register/manage members and companions for assigned Trip Departments only.
- Viewer: view permitted information, no mutation actions.
Role names do not directly drive frontend checks. The frontend checks permission codes.

## 6. Main business lifecycle
1. Admin creates Trip Year with name, year, total capacity, description; status defaults to Draft.
2. Admin adds Trip Departments and sets allocated capacity.
3. Trip Year remaining allocation is total capacity minus sum of department allocation.
4. Admin assigns coordinator(s) to Trip Departments according to final coordinator rule.
5. Admin opens the Trip Year.
6. Authorized coordinator searches/selects themselves or a coordinator context and selects a Trip Department they are assigned to.
7. Coordinator registers primary member, companion option (0–4), and document.
8. Registration saves primary assignment and companion rows related to it; document metadata/file is attached to the assignment.
9. Department registration is reviewed and marked complete.
10. Admin closes Trip Year when closure rules are met.
11. Reports become available according to permissions.

## 7. Trip status
Initial statuses:
- Draft: setup/configuration. Registration disabled.
- Open: registration permitted, subject to permissions and coordinator scope.
- Closed: registration and changes locked, except any explicitly approved administrative correction process.

Allowed transitions:
- Draft -> Open
- Open -> Closed
No reopening flow is included unless approved. Status actions are permission- and state-dependent.

## 8. Trip Department status
Proposed:
- Pending
- InProgress
- Completed

Status can be derived from registrations or managed by coordinator/admin, to be confirmed. Trip status and department status are distinct.

## 9. Functional requirements
### Trips
- Create, view, edit trip.
- Search trips by name/year/status.
- List trips in reusable data table with pagination and sorting.
- Add Trip Department from row action modal.
- Status action (open/close) shown only when permission and valid state allow.
- Trip status defaults to Draft.
- Prevent department allocations from exceeding trip capacity.
- Avoid duplicate department allocation for same Trip Year unless business rule permits.

### Department allocation and coordinator
- Select Trip Year using searchable dropdown.
- Search/submit selection.
- Display all Trip Departments linked to selected Trip.
- Display capacity, coordinator, registered count, remaining count, status.
- Assign/change coordinator using modal.
- Restrict assignment to authorized users.
- Assignment is permission-driven.

### Member assignment
- Search/select coordinator/member context.
- Load Trip Departments where selected user is coordinator.
- If multiple eligible departments exist, require selecting a target department.
- Show Trip Year and Trip Department summary card at full content width.
- Show primary member registration form.
- Companion choice: with companions / without companions.
- With companions: add/edit/remove companion forms; maximum four.
- Upload PDF document initially (type/size constraints configurable).
- Validate capacity, trip open status, assignment scope, required fields.
- Save assignment with companions and document metadata as one logical operation.
- Refresh capacity/summary after successful save.

### Assignment list
- Select Trip Year and Department using searchable dropdowns.
- Search to load assignment table.
- Display member, employee identifier if available, coordinator, companion count, document indicator, registration date, actions.
- Show companions in modal/drawer.
- Edit member and companion details subject to permissions.
- View/download assignment document.
- Delete/withdraw assignment only if allowed by business rules.

### Trip details
- Trip summary and status.
- Capacity and allocation statistics.
- Member/companion/traveler totals.
- Department progress and coordinator overview.
- Overview, departments, members, documents tabs are proposed.
- Link to Assignment List with trip filters preselected where useful.

### Dashboard
- Statistics only; no data tables.
- Total trips, draft/open/closed trips.
- Capacity, allocated, registered primary members, companions, total travelers, remaining capacity.
- Charts for status and capacity/registration.
- Department completion summary may be represented visually.

### Reports
- Select Trip Year.
- Trip summary report.
- Department report.
- Primary member report.
- Companion report.
- Full report.
- PDF and Excel export controls (backend generation later).
- Report viewing, generation, and export use distinct permissions.

## 10. Capacity terms
Do not mix these counters:
- Trip total capacity.
- Capacity allocated to departments.
- Unallocated trip capacity.
- Primary member count.
- Companion count.
- Total traveler count.
- Department allocation remaining.

Recommended formulas, pending policy decision:
- Trip Unallocated Capacity = Trip Total Capacity - Sum Department Allocated Capacity.
- Department Primary Slots Remaining = Department Allocation - Primary Members Registered.
- Department Traveler Slots Remaining = Department Allocation - (Primary Members + Companions), if companions count against allocation.
- Total Travelers = Primary Members + Companions.

Capacity policy must be confirmed before implementing validation logic. Do not assume primary-only capacity and total-traveler capacity are interchangeable.

## 11. Security
- UI visibility is not authorization.
- Frontend hides routes/navigation/actions based on permissions for UX.
- Backend independently authenticates and authorizes every API call.
- Coordinator must be scoped to assigned Trip Department(s).
- Avoid exposing sensitive identity fields unless required and permitted.

## 12. Acceptance criteria (product level)
- User sees only permitted sidebar items.
- Direct navigation to restricted route is denied/redirected.
- Table actions appear only when permissions and current row state allow.
- Trip cannot be opened before required setup validation.
- Department allocation cannot exceed Trip Year capacity.
- Coordinator cannot register into another coordinator's department.
- Companion count never exceeds four per primary member.
- Assignment save displays validation, loading, success, and error states.
- Trip closure locks assignment changes.
- Dashboard has statistics/charts only, no tables.
- English-only UI content with RTL layout on every page.
- Search, select, filters, empty states and pagination work in frontend mock mode.
