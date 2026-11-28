# Department Allocation — Step-by-Step Implementation Guide

This guide walks you through building the **Department Allocation** feature from scratch. You must type the code yourself — do not copy-paste. Follow each step in order.

## Feature Overview

The Department Allocation page lets an admin:
1. Select a Trip Year from a searchable dropdown.
2. View a summary card with trip capacity (total, allocated, unallocated) and registration occupancy.
3. View a table of all departments allocated to that trip, with coordinator, registered travelers, remaining capacity, and status.
4. Assign/change a coordinator for a department (modal).
5. Update a department's allocated capacity (modal).
6. Mark a department as Completed (confirmation dialog).
7. Remove a department allocation (confirmation dialog, Draft-only, no registrations).

---

## Prerequisites (must exist before you start)

Make sure these are already implemented in your project:

| Item | Location | Purpose |
|------|----------|---------|
| Domain models | `src/app/core/data/atms-domain.models.ts` | `Trip`, `TripSummary`, `TripDepartment`, `TripDepartmentSummary`, `SystemUser`, `TripStatus`, `TripDepartmentStatus` |
| Capacity utils | `src/app/core/data/capacity.utils.ts` | `calculateOccupiedCapacity(primaryCount, companionCount, policy)` |
| Mock store | `src/app/core/data/mock-atms.store.ts` | `MockAtmsStore` with `tripSummaries`, `tripDepartmentSummaries`, `tripDepartments`, `users`, `nextId` |
| Policy config | `src/app/core/config/api.config.ts` | `APP_POLICY_CONFIG`, `CapacityPolicyMode` |
| Permission constants | `src/app/core/auth/permission.constants.ts` | `PERMISSIONS` object with `TRIP_DEPARTMENT_*` codes |
| Permission service | `src/app/core/auth/permission.service.ts` | `PermissionService` with `hasPermission` |
| Notification service | `src/app/shared/services/notification.service.ts` | `NotificationService` with `showSuccess`/`showError` |
| Shared components | `src/app/shared/components/` | `PageHeader`, `SearchableSelect`, `DataTable`, `StatusBadge`, `CapacitySummary`, `ModalDialog`, `ConfirmDialog`, `LoadingState`, `EmptyState`, `ErrorState` |
| Routing | `src/app/app.routes.ts` | Route registered for `/department-allocation` with `permissionGuard` and `TRIP_DEPARTMENT_VIEW` |

---

## Step 1 — Create the folder structure

Create these directories under `src/app/features/department-allocation/`:

```
department-allocation/
  pages/
    department-allocation-page.component.ts
  components/
    coordinator-assignment-form/
      coordinator-assignment-modal.component.ts
  models/
    department-allocation.models.ts
  services/
    department-allocation.service.ts
    department-allocation.provider.ts
```

**Why:** The architecture plan separates each feature into pages, components, models, and services. The page is the UI container; the models hold DTOs; the services talk to a provider; the provider talks to the mock store. The coordinator assignment is its own reusable modal component.

---

## Step 2 — Write the models (DTOs)

Create `src/app/features/department-allocation/models/department-allocation.models.ts`.

You need three interfaces:

1. **`TripAllocationOverviewDto`** — the result returned when a trip is selected. It holds the trip summary and the array of departments allocated to it.
2. **`AssignCoordinatorDto`** — payload for assigning a coordinator to a department. Fields: `tripDepartmentId` (string), `coordinatorUserId` (string).
3. **`UpdateAllocationCapacityDto`** — payload for changing a department's allocated capacity. Fields: `tripDepartmentId` (string), `allocatedCapacity` (number), `description?` (optional string).

**What to type:** Import `TripDepartmentSummary` and `TripSummary` from your core domain models file. Define the three interfaces with `readonly` properties. Export them.

**Key design decision:** Keep DTOs lean. They only carry what the provider needs to perform the operation. Do not put UI state here.

---

## Step 3 — Write the data provider interface and injection token

Create `src/app/features/department-allocation/services/department-allocation.provider.ts`.

This file has three parts:

### Part A — The provider interface

Define an interface (e.g. `DepartmentAllocationDataProvider`) with these methods:

- `getSelectableTrips(): Observable<readonly TripSummary[]>` — trips available to pick from the dropdown.
- `getTripAllocationOverview(tripId: string): Observable<TripAllocationOverviewDto>` — trip + its departments.
- `searchEligibleCoordinators(query?: string): Observable<readonly SystemUser[]>` — users who can be coordinators.
- `assignCoordinator(dto: AssignCoordinatorDto): Observable<TripDepartment>` — save coordinator assignment.
- `updateAllocation(dto: UpdateAllocationCapacityDto): Observable<TripDepartment>` — change allocated capacity.
- `completeDepartment(tripDepartmentId: string): Observable<TripDepartment>` — mark department Completed.
- `deleteTripDepartment(tripDepartmentId: string): Observable<void>` — remove allocation.

### Part B — The injection token

Create an `InjectionToken<DepartmentAllocationDataProvider>` (e.g. `DEPARTMENT_ALLOCATION_PROVIDER`) with `providedIn: 'root'` and a factory that injects your mock provider class.

### Part C — The mock provider class

Create an `@Injectable({ providedIn: 'root' })` class implementing the interface. Inject `MockAtmsStore` and `APP_POLICY_CONFIG`.

Implement each method:

- **`getSelectableTrips`**: return `this.store.tripSummaries()` sorted by year descending, wrapped in `of(...).pipe(delay(80))`.
- **`getTripAllocationOverview`**: find the trip by id; if missing, `throwError`. Filter `this.store.tripDepartmentSummaries()` by `tripId`. Return `{ trip, departments }`.
- **`searchEligibleCoordinators`**: filter `this.store.users()` where `isActive && isEligibleCoordinator`. If a query is provided, filter by name/employeeId/email (case-insensitive). Return `of(...).pipe(delay(80))`.
- **`assignCoordinator`**: find the department summary; validate not Closed; find the user (active + eligible coordinator); update `tripDepartments` signal setting `coordinatorUserId`.
- **`updateAllocation`**: find department summary; validate not Closed; compute occupied seats via `calculateOccupiedCapacity`; reject if new capacity < occupied; compute max allowed from trip unallocated + current allocation; reject if exceeded; update `allocatedCapacity` and `description`.
- **`completeDepartment`**: find department summary; validate trip is Open; if policy disallows completing with unused capacity and `remainingCapacity > 0`, reject; set status to `Completed`.
- **`deleteTripDepartment`**: find department summary; validate trip is Draft AND primaryMemberCount === 0; remove from `tripDepartments` signal.

Wrap all returns in `of(...).pipe(delay(...))` to simulate network latency.

**Key design decision:** The provider is the boundary between the page and the data. Later, you replace the mock provider with an HttpClient implementation without changing the page.

---

## Step 4 — Write the feature service

Create `src/app/features/department-allocation/services/department-allocation.service.ts`.

Create an `@Injectable({ providedIn: 'root' })` class that injects the provider injection token.

Add thin wrapper methods that delegate to the provider:

- `getSelectableTrips()`
- `getTripAllocationOverview(tripId)`
- `searchEligibleCoordinators(query?)`
- `assignCoordinator(dto)`
- `updateAllocation(dto)`
- `completeDepartment(tripDepartmentId)`
- `deleteTripDepartment(tripDepartmentId)`

Each returns the provider's Observable directly.

**Why a service layer?** The page should never import the provider or mock store directly. The service is the single entry point the page uses.

---

## Step 5 — Write the Coordinator Assignment modal component

Create `src/app/features/department-allocation/components/coordinator-assignment-form/coordinator-assignment-modal.component.ts`.

This is a standalone modal component opened from the page. It needs:

### Inputs
- `open: boolean` — whether the modal is visible.
- `tripDepartment: TripDepartmentSummary | null` — the department being edited.

### Outputs
- `closed: void` — emitted when the user cancels/closes.
- `saved: void` — emitted when the coordinator is saved.

### Template
Use your `ModalDialogComponent`. Inside:
- A header showing department name and trip.
- A searchable select for choosing a coordinator (options: name + employeeId + email).
- Validation message if no coordinator selected.
- Footer with Cancel and Save buttons.

### Class
- Inject `DepartmentAllocationService` and `NotificationService`.
- Signals: `coordinators` (list), `selectedCoordinatorId`, `loading`, `error`.
- On `open` change, load eligible coordinators via the service.
- On save: call `assignCoordinator` with `{ tripDepartmentId, coordinatorUserId }`. On success, close modal and emit `saved`. On error, show `error` in template.

**Key design decision:** The modal is self-contained — it loads its own options and saves via the service. The page only listens to `saved` and refreshes its overview.

---

## Step 6 — Write the main page component

Create `src/app/features/department-allocation/pages/department-allocation-page.component.ts`.

This is the largest file. Build it in this order:

### A. Imports
Import Angular core (`Component`, `OnInit`, `computed`, `inject`, `signal`), `FormsModule`, `ActivatedRoute`, your permission constants, policy config, domain models, capacity utils, all shared components you use, your service, models, and the coordinator modal.

### B. Component decorator
- `selector: 'app-department-allocation-page'`
- `standalone: true`
- `imports`: list every shared component and the coordinator modal.
- Template: inline (see below).
- Styles: optional, inline or separate.

### C. Template structure
Build these sections in order:

1. **PageHeader** — title "Department Allocation & Coordinator Assignment", subtitle explaining the purpose.

2. **Filter Panel** (a card):
   - Searchable select for Trip Year (bound to `selectedTripId()`).
   - Search button (disabled when no trip selected or loading).
   - On click, call `loadOverview()`.

3. **Loading / Error / Empty states**:
   - `loading()` → `LoadingStateComponent`.
   - `error()` → `ErrorStateComponent` with retry → `loadOverview()`.
   - `!overview()` → `EmptyStateComponent` telling user to select a trip.

4. **Trip summary & capacity** (when `overview()` exists):
   - Trip name, year, status badge, description.
   - Three small boxes: Total Capacity, Allocated, Unallocated.
   - `CapacitySummaryComponent` showing allocated, primary count, companion count.

5. **Department table** (`DataTableComponent`):
   - Columns: Department (custom template), Allocated (number), Coordinator (custom template), Registered (custom template showing P+C), Remaining (number), Status (status badge).
   - Rows: `overview().departments`.
   - Actions: define `rowActions` array (see below).
   - Custom cell templates using `<ng-template tableCell="key" let-row>`.

6. **Coordinator assignment modal** — `<app-coordinator-assignment-modal>` bound to `coordModalOpen()` and `selectedDeptForCoord()`.

7. **Edit allocation capacity modal** — `<app-modal-dialog>` with a number input for capacity (bound to `editCapacityValue`) and a textarea for notes. Min/max validation shown as form text.

8. **Confirm dialog** — `<app-confirm-dialog>` driven by a `pendingAction()` signal (for Complete and Delete actions).

### D. Class members
Define signals:

- `selectableTrips` (private) — list of trips for dropdown.
- `selectedTripId` — currently selected trip id.
- `loading`, `error` — page load state.
- `overview` — the trip allocation data.
- `coordModalOpen`, `selectedDeptForCoord` — coordinator modal state.
- `editAllocOpen`, `selectedDeptForEdit`, `editCapacityValue`, `editDescValue`, `editBusy`, `editError` — edit allocation modal state.
- `pendingAction` — object with type ('complete' | 'delete'), td, title, message, warningNote?, confirmLabel, variant.
- `actionBusy` — whether a confirm action is in flight.

Define computed:

- `tripOptions` — map `selectableTrips` to `SelectOption<string>[]`.
- `columns` — readonly array of `TableColumn<TripDepartmentSummary>`.
- `rowActions` — readonly array of `TableActionItem<TripDepartmentSummary>` with permission checks and visibility predicates.

### E. Methods to implement

- **`ngOnInit`**: subscribe to `getSelectableTrips()`. If a `tripId` query param exists and matches, auto-select and load.
- **`loadOverview(tripId)`**: set loading, clear error, call `getTripAllocationOverview`, set overview on success or error on failure.
- **`onTripChange(id)`**: update `selectedTripId`, reset department-related state.
- **`onCoordSaved()`**: close coordinator modal, reload overview.
- **`minEditCapacity(td)`**: return `Math.max(1, calculateOccupiedCapacity(primary, companion, policy))`.
- **`maxEditCapacity(td)`**: return `trip.unallocatedCapacity + td.allocatedCapacity`.
- **`saveAllocationEdit()`**: validate, call `updateAllocation`, on success show success notification and reload; on error set `editError`.
- **`executePendingAction()`**: based on `pendingAction().type`, call `completeDepartment` or `deleteTripDepartment`. On success, clear pending action, reload, show notification.
- **Row action handlers**: `assign-coordinator` opens coordinator modal; `edit-allocation` opens edit modal; `complete-dept` and `delete-dept` set `pendingAction`.

### F. Row actions definition
Build a `rowActions` array with these entries (each with `id`, `label`, `icon`, `variant`, `requiredPermissions`, `isVisible`, `handler`):

1. **Assign Coordinator** — permission `TRIP_DEPARTMENT_ASSIGN_COORDINATOR`, visible when trip not Closed.
2. **Update Capacity** — permission `TRIP_DEPARTMENT_UPDATE`, visible when trip not Closed.
3. **Mark Completed** — permission `MEMBER_ASSIGNMENT_COMPLETE_DEPARTMENT`, variant success, visible when trip Open and status not Completed. Warning note if remaining capacity > 0.
4. **Remove Allocation** — permission `TRIP_DEPARTMENT_DELETE`, variant danger, visible when trip Draft and primaryMemberCount === 0.

---

## Step 7 — Register the route

In `src/app/app.routes.ts`, add a route under the shell children:

```ts
{
  path: 'department-allocation',
  component: DepartmentAllocationPageComponent,
  canActivate: [permissionGuard],
  data: { permissions: [PERMISSIONS.TRIP_DEPARTMENT_VIEW] },
},
```

Import the page component and `PERMISSIONS`.

---

## Step 8 — Add to sidebar navigation

In `src/app/core/config/navigation.config.ts`, add a `NavigationItem`:

```ts
{
  id: 'department-allocation',
  label: 'Department Allocation',
  icon: 'bi-diagram-3',
  route: '/department-allocation',
  requiredPermissions: [PERMISSIONS.TRIP_DEPARTMENT_VIEW],
},
```

---

## Step 9 — Build and verify

Run `ng build`. Fix any type errors. The page should:
- Compile without errors.
- Show the trip selector dropdown.
- Load departments after selecting a trip and clicking Search.
- Show capacity summary and department table.
- Open modals for coordinator assignment and capacity edit.
- Show confirm dialogs for Complete and Delete.

---

## Checklist before moving to the next feature

- [ ] All files created under `department-allocation/`.
- [ ] Models define the three DTOs.
- [ ] Provider has all 7 methods and an injection token.
- [ ] Service wraps all provider methods.
- [ ] Coordinator modal loads coordinators and saves via service.
- [ ] Page has filter, table, summary, and action modals.
- [ ] Route and sidebar item registered.
- [ ] `ng build` passes.
- [ ] English-only copy; RTL layout consistent with the rest of the app.

---

## What NOT to do

- Do not import `MockAtmsStore` directly in the page. Always go through the service.
- Do not hard-code permission strings; use `PERMISSIONS.*` constants.
- Do not skip the provider abstraction — you will need it later when replacing mocks with HTTP.
- Do not mix `left`/`right` CSS; use logical properties (`margin-inline`, `padding-inline`, etc.) for RTL compliance.
