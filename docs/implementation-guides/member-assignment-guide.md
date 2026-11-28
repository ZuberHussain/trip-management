# Member Assignment — Step-by-Step Implementation Guide

This guide walks you through building the **Member Assignment** feature from scratch. You must type the code yourself — do not copy-paste. Follow each step in order.

## Feature Overview

The Member Assignment page lets a coordinator:
1. Select themselves (or another coordinator) as the coordinator context from a searchable dropdown.
2. Load the Trip Departments they are assigned to coordinate.
3. If multiple eligible departments exist, explicitly select a target department (never auto-pick).
4. View a full-width Trip Department capacity summary card.
5. Register a primary member (system user or external member).
6. Toggle "With Companions" / "Without Companions".
7. Add up to 4 companions via a modal form (name, relationship, optional phone/ID/DOB/gender).
8. Upload a supporting PDF document (type/size validated).
9. Validate capacity, trip Open status, assignment scope, and required fields.
10. Save the assignment with companions and document as one logical operation.
11. Refresh capacity counts after save.

---

## Prerequisites (must exist before you start)

Make sure these are already implemented in your project:

| Item | Location | Purpose |
|------|----------|---------|
| Domain models | `src/app/core/data/atms-domain.models.ts` | `SystemUser`, `TripDepartmentSummary`, `Companion`, `AssignmentDocument`, `MemberAssignment`, `CompanionRelationship`, `AssignmentStatus` |
| Capacity utils | `src/app/core/data/capacity.utils.ts` | `calculateRequestedSeats(companionCount, policy)` |
| Mock store | `src/app/core/data/mock-atms.store.ts` | `MockAtmsStore` with `users`, `tripDepartmentSummaries`, `assignments`, `createCompanionRecord`, `createDocumentRecord`, `nextId` |
| Auth service | `src/app/core/auth/auth.service.ts` | `AuthService` with `currentUser`, `loginAsMockUser`, `mockProfiles` |
| Permission constants | `src/app/core/auth/permission.constants.ts` | `PERMISSIONS` object with `MEMBER_ASSIGNMENT_*`, `COMPANION_*`, `ASSIGNMENT_DOCUMENT_*` |
| Permission service | `src/app/core/auth/permission.service.ts` | `PermissionService` with `hasPermission` |
| Policy config | `src/app/core/config/api.config.ts` | `APP_POLICY_CONFIG` (capacityPolicy, maxCompanionsPerAssignment, requireDocumentOnAssignment, etc.) |
| Notification service | `src/app/shared/services/notification.service.ts` | `NotificationService` |
| Shared components | `src/app/shared/components/` | `PageHeader`, `SearchableSelect`, `StatusBadge`, `CapacitySummary`, `DocumentUpload`, `EmptyState`, `LoadingState`, `ModalDialog` |
| Routing | `src/app/app.routes.ts` | Route registered for `/member-assignment` with `permissionGuard` |

---

## Step 1 — Create the folder structure

Create these directories under `src/app/features/member-assignment/`:

```
member-assignment/
  pages/
    member-assignment-page.component.ts
  components/
    companion-form/
      companion-form-modal.component.ts
    companion-list/
      companion-list.component.ts
  models/
    member-assignment.models.ts
  services/
    member-assignment.service.ts
    member-assignment.provider.ts
```

**Why:** The page is the main workflow container. Companion form and list are reusable components. Models hold DTOs and draft types. Services/providers handle data access.

---

## Step 2 — Write the models

Create `src/app/features/member-assignment/models/member-assignment.models.ts`.

You need two interfaces:

### 1. `CompanionDraft`
A client-side draft of a companion before it is saved to the store. Fields:
- `localId: string` — temporary id for tracking in the local signal.
- `fullName: string` — required.
- `relationship: CompanionRelationship` — 'Spouse' | 'Child' | 'Parent' | 'Sibling' | 'Other'.
- `phone?: string` — optional.
- `identityNumber?: string` — optional.
- `dateOfBirth?: string` — optional.
- `gender?: 'Male' | 'Female' | 'Prefer not to say'` — optional.

### 2. `CreateMemberAssignmentDto`
The payload sent to the provider when saving. Fields:
- `tripDepartmentId: string`
- `coordinatorUserId: string`
- `memberType: 'system' | 'external'`
- `memberUserId: string | null` — only for system members.
- `memberName: string`
- `employeeId?: string`
- `email?: string`
- `phone?: string`
- `notes?: string`
- `companions: readonly Omit<CompanionDraft, 'localId'>[]` — companions without localId.
- `document: UploadedDocumentMeta | null` — imported from your document-upload component.

**What to type:** Import `CompanionRelationship` from core domain models. Import `UploadedDocumentMeta` from your document-upload component. Define both interfaces with `readonly` properties. Export them.

**Key design decision:** `CompanionDraft` uses `localId` because companions are created client-side before the parent assignment exists. The `localId` is stripped when building the `CreateMemberAssignmentDto`.

---

## Step 3 — Write the data provider interface and injection token

Create `src/app/features/member-assignment/services/member-assignment.provider.ts`.

### Part A — The provider interface

Define `MemberAssignmentDataProvider` with:
- `getCoordinators(): Observable<readonly SystemUser[]>`
- `getSystemMembers(): Observable<readonly SystemUser[]>`
- `getCoordinatorTripDepartments(coordinatorUserId: string): Observable<readonly TripDepartmentSummary[]>`
- `createAssignment(dto: CreateMemberAssignmentDto): Observable<MemberAssignment>`

### Part B — The injection token

Create `MEMBER_ASSIGNMENT_PROVIDER` as an `InjectionToken<MemberAssignmentDataProvider>` with `providedIn: 'root'` and a factory injecting your mock provider class.

### Part C — The mock provider class

Create `@Injectable({ providedIn: 'root' })` class implementing the interface. Inject `MockAtmsStore`, `APP_POLICY_CONFIG`, and `AuthService`.

Implement each method:

- **`getCoordinators`**: filter `this.store.users()` where `isActive && isEligibleCoordinator`. Wrap in `of(...).pipe(delay(80))`.
- **`getSystemMembers`**: filter `this.store.users()` where `isActive`. Wrap in `of(...).pipe(delay(80))`.
- **`getCoordinatorTripDepartments`**: filter `this.store.tripDepartmentSummaries()` by `coordinatorUserId`. Wrap in `of(...).pipe(delay(120))`.
- **`createAssignment`**: This is the most complex method. Validate in order:
  1. Trip department exists (else throwError).
  2. Trip status is `Open` (else throwError).
  3. Department status is not `Completed` (else throwError).
  4. `td.coordinatorUserId === dto.coordinatorUserId` (scope check — coordinator can only register in their own departments).
  5. `dto.companions.length <= policy.maxCompanionsPerAssignment` (else throwError).
  6. If `policy.requireDocumentOnAssignment` and no document, throwError.
  7. If `memberType === 'system'` and `memberUserId` set, check for duplicate registration in same department (else throwError).
  8. `requestedSeats = calculateRequestedSeats(dto.companions.length, policy.capacityPolicy)`. If `requestedSeats > td.remainingCapacity`, throwError.
  9. Build the `MemberAssignment` object: id from `store.nextId('asg')`, registrationDate = now, status `Registered`, companions via `store.createCompanionRecord`, document via `store.createDocumentRecord` if present.
  10. Push to `store.assignments`.
  11. Auto-transition department `Pending` → `InProgress` on first registration.
  12. Return `of(created).pipe(delay(180))`.

**Key design decision:** All business validation lives in the provider, not the page. The page only collects user input and displays errors returned by the provider.

---

## Step 4 — Write the feature service

Create `src/app/features/member-assignment/services/member-assignment.service.ts`.

Create `@Injectable({ providedIn: 'root' })` class injecting `MEMBER_ASSIGNMENT_PROVIDER`.

Add thin wrappers:
- `getCoordinators()`
- `getSystemMembers()`
- `getCoordinatorTripDepartments(coordinatorUserId)`
- `createAssignment(dto)`

Each delegates to the provider and returns its Observable.

---

## Step 5 — Write the Companion List component

Create `src/app/features/member-assignment/components/companion-list/companion-list.component.ts`.

This component displays added companions as cards and lets the user edit/remove them.

### Inputs
- `companions: readonly CompanionDraft[]` (required)
- `maxCompanions: number` (default 4)
- `readonly: boolean` (default false)

### Outputs
- `edit: CompanionDraft` — emitted when edit clicked.
- `remove: string` (localId) — emitted when remove clicked.

### Template
- If empty: show a "No companions added yet" hint.
- Else: render a grid of cards. Each card shows:
  - Number, full name.
  - Relationship badge, optional gender badge.
  - Optional phone, identity number, DOB (as `.ltr-value` for RTL-safe display).
  - Edit and Remove buttons (hidden when `readonly`).

**Key design decision:** This is purely presentational. It emits events; the page handles the logic.

---

## Step 6 — Write the Companion Form modal component

Create `src/app/features/member-assignment/components/companion-form/companion-form-modal.component.ts`.

This is a modal for adding or editing one companion.

### Inputs
- `open: boolean` (required)
- `companion: CompanionDraft | null` (null = add mode)

### Outputs
- `closed: void`
- `saved: CompanionDraft`

### Template
Use `ModalDialogComponent`. Inside:
- Reactive form with fields: fullName (required, min 2, max 120), relationship (required dropdown with the 5 values), phone (optional, `.ltr-value`), identityNumber (optional, `.ltr-value`), dateOfBirth (optional date input, `.ltr-value`), gender (optional select).
- Footer: Cancel and Save buttons.

### Class
- Inject `NonNullableFormBuilder`.
- Build form with validators.
- Use `effect()` to reset the form when `open()` becomes true, populating from `companion()` if editing.
- `submit()`: validate, build a `CompanionDraft` (generate `localId` if new, reuse if editing), trim values, convert empty strings to `undefined`, emit `saved`.

**Key design decision:** The form manages its own state via ReactiveForms. The `effect()` ensures the form repopulates whenever the modal opens with a different companion to edit.

---

## Step 7 — Write the main page component

Create `src/app/features/member-assignment/pages/member-assignment-page.component.ts`.

This is the biggest file. Build it in this order:

### A. Imports
Import Angular core (`Component`, `OnInit`, `computed`, `inject`, `signal`), `NonNullableFormBuilder`, `ReactiveFormsModule`, `Validators`, `AuthService`, permission constants, permission service, policy config, domain models, capacity utils, all shared components, companion components, models, and service.

### B. Component decorator
- `selector: 'app-member-assignment-page'`
- `standalone: true`
- `imports`: `ReactiveFormsModule`, `PageHeaderComponent`, `SearchableSelectComponent`, `StatusBadgeComponent`, `CapacitySummaryComponent`, `DocumentUploadComponent`, `LoadingStateComponent`, `EmptyStateComponent`, `CompanionListComponent`, `CompanionFormModalComponent`.
- Template: inline.
- Styles: optional.

### C. Template structure
Build these sections in order:

1. **PageHeader** — title "Member Assignment", subtitle describing the workflow.

2. **Step 1: Coordinator & Department selection** (a card):
   - Searchable select for Coordinator Context (bound to `selectedCoordinatorId()`).
   - Searchable select for Assigned Trip Department (bound to `selectedTripDepartmentId()`, disabled when no coordinator or loading departments).
   - Show hint when multiple departments eligible (require explicit selection).

3. **Loading / Empty states**:
   - `loadingDepartments()` → `LoadingStateComponent`.
   - No coordinator selected → `EmptyStateComponent` "Select a Coordinator".
   - No department selected → `EmptyStateComponent` "Select a Target Trip Department".

4. **Department summary card** (when department selected):
   - Trip name/year, status badge.
   - Department name/code, status, coordinator.
   - Alert if trip not Open (registration disabled).
   - Alert if department Completed (registrations locked).
   - `CapacitySummaryComponent` with allocated, primary count, companion count, and `countCompanionsInCapacity` bound to `policy.capacityPolicy === 'totalTravelers'`.

5. **Registration form** (`[formGroup]="form"`, `(ngSubmit)="submitAssignment()"`):
   - Error alert for `submitError()`.
   - **Primary Member Details**:
     - Member Source radio (System / External) — only if `policy.allowExternalMembers`.
     - System member searchable select (required when system).
     - Full name input (required), Employee/Ref ID, Email, Phone, Notes (readonly when system member selected).
   - **Supporting Document**:
     - `DocumentUploadComponent` with `required`, `acceptedMimeTypes`, `acceptedExtensions`, `maxSizeBytes` from policy; `value` bound to `uploadedDocument()`; `(fileChange)` updates `uploadedDocument`.
     - Hide or show "no upload permission" message based on `canUploadDocument()`.
   - **Capacity Impact Preview** (small box): Primary Member: 1, Companions: count, Capacity Slots Needed: `requestedSeats()`, Department Remaining: `dept.remainingCapacity`.
   - **Companions**:
     - Radio: Without Companions / With Companions (bound to `companionMode`).
     - With Companions: show count, Add Companion button (disabled at max or when not submit-able), `CompanionListComponent` with edit/remove outputs.
   - **Submit footer**: Reset Form button, Save Member Assignment button (disabled when saving or not submit-able, shows spinner when saving).

6. **Companion form modal** — `<app-companion-form-modal>` bound to `companionModalOpen()` and `editingCompanion()`.

### D. Class members
Define signals:

- `coordinators` (private), `systemMembers` (private) — lists loaded from service.
- `selectedCoordinatorId`, `selectedTripDepartmentId`, `eligibleDepartments`, `loadingDepartments`.
- `companions` — readonly `CompanionDraft[]`.
- `uploadedDocument` — `UploadedDocumentMeta | null`.
- `companionModalOpen`, `editingCompanion`.
- `saving`, `submitError`.

Define computed:

- `canCreateCompanion` — `hasPermission(COMPANION_CREATE)`.
- `canUploadDocument` — `hasPermission(ASSIGNMENT_DOCUMENT_UPLOAD)`.
- `coordinatorOptions`, `departmentOptions`, `memberOptions` — map to `SelectOption<string>[]`.
- `selectedDepartment` — find department by id.
- `requestedSeats` — `calculateRequestedSeats(companion count when 'with' else 0, policy.capacityPolicy)`.
- `canSubmitRegistration` — department exists, trip Open, department not Completed, has `MEMBER_ASSIGNMENT_CREATE` permission.

Define the `form` group:
- `memberType: 'system' | 'external'` (required)
- `memberUserId: string | null` (required when system)
- `memberName: string` (required, minLength 2)
- `employeeId`, `email`, `phone`, `notes` — optional
- `companionMode: 'without' | 'with'`

### E. Methods to implement

- **`ngOnInit`**: subscribe to `getCoordinators()` and `getSystemMembers()`. If current user is a coordinator, auto-select them.
- **`onCoordinatorChange(id)`**: reset department selection, clear error, load departments via `getCoordinatorTripDepartments`. Auto-select only if exactly 1 department (never auto-pick when > 1).
- **`onMemberTypeChange(mode)`**: add/remove required validator on `memberUserId`; reset member fields.
- **`onSystemMemberSelected(userId)`**: populate name/employeeId/email/phone from the selected user.
- **`onCompanionModeChange(mode)`**: if 'without', clear companions.
- **`openAddCompanion()`**: guard against max; set `editingCompanion` null; open modal.
- **`openEditCompanion(draft)`**: set `editingCompanion`; open modal.
- **`onCompanionSaved(draft)`**: update existing or append new (respecting max); close modal.
- **`removeCompanion(localId)`**: filter out.
- **`isControlInvalid(name)`**: check invalid && (dirty || touched).
- **`resetMemberForm()`**: reset form, companions, document, error.
- **`submitAssignment()`**:
  1. Guard: coordinator + department present.
  2. If form invalid → mark all touched, set error, return.
  3. Determine active companions based on `companionMode`.
  4. Validate companion count <= max.
  5. If document required and missing → error, return.
  6. If `requestedSeats() > dept.remainingCapacity` → error, return.
  7. Build `CreateMemberAssignmentDto` from form raw value + companions (strip `localId`) + document.
  8. Set `saving`, call `createAssignment`.
  9. On success: show success notification, reset form, refresh departments.
  10. On error: set `saving` false, set `submitError`.

**Key design decision:** The form stays on the page (not in a modal) because the workflow has multiple coordinated sections (coordinator/department selection, member details, companions, document). A modal would be too cramped.

---

## Step 8 — Register the route

In `src/app/app.routes.ts`, add:

```ts
{
  path: 'member-assignment',
  component: MemberAssignmentPageComponent,
  canActivate: [permissionGuard],
  data: { permissions: [PERMISSIONS.MEMBER_ASSIGNMENT_CREATE] },
},
```

---

## Step 9 — Add to sidebar navigation

In `src/app/core/config/navigation.config.ts`, add:

```ts
{
  id: 'member-assignment',
  label: 'Member Assignment',
  icon: 'bi-person-plus',
  route: '/member-assignment',
  requiredPermissions: [PERMISSIONS.MEMBER_ASSIGNMENT_CREATE],
},
```

---

## Step 10 — Build and verify

Run `ng build`. Fix type errors. The page should:
- Compile without errors.
- Show coordinator dropdown; after selecting, load departments.
- Show department summary with capacity.
- Allow member entry (system or external).
- Allow adding up to 4 companions via modal.
- Allow PDF upload with type/size validation.
- Block save when capacity exceeded, trip not Open, or required fields missing.
- Refresh department counts after successful save.

---

## Checklist before moving to the next feature

- [ ] All files created under `member-assignment/`.
- [ ] Models define `CompanionDraft` and `CreateMemberAssignmentDto`.
- [ ] Provider has all 4 methods, injection token, and full validation in `createAssignment`.
- [ ] Service wraps all provider methods.
- [ ] Companion list is presentational with edit/remove outputs.
- [ ] Companion form modal uses ReactiveForms and `effect()` for open-state repopulation.
- [ ] Page has coordinator/department selection, member form, companions, document, and submit.
- [ ] Page enforces max 4 companions and capacity validation.
- [ ] Route and sidebar item registered.
- [ ] `ng build` passes.
- [ ] English-only copy; RTL layout consistent.

---

## What NOT to do

- Do not import `MockAtmsStore` directly in the page. Always go through the service.
- Do not auto-select a department when more than one is eligible — require explicit user selection.
- Do not hard-code permission strings; use `PERMISSIONS.*` constants.
- Do not put validation logic in the page template — keep it in the provider/service.
- Do not skip `localId` on `CompanionDraft` — you need it to track companions before the assignment is saved.
- Do not mix `left`/`right` CSS; use logical properties for RTL compliance.
