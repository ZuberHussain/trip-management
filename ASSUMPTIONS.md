# Pending Business Decisions & Frontend Assumptions

This file records the 10 pending business rules identified in `Requirements/00-README.md` and `Requirements/01-PRD.md`.
All behaviors below are centralized in `APP_POLICY_CONFIG` (`src/app/core/config/api.config.ts`) so they can be adjusted cleanly once backend/client decisions are finalized.

1. **Capacity Counting Policy (`capacityPolicy: 'totalTravelers'`)**:
   - Assumption: Department allocated capacity counts **Total Travelers** (`Primary Members + Companions`), while UI surfaces **Primary Registered**, **Companions**, **Total Travelers**, and **Remaining** separately to prevent mixing counters.
   - Configurable to `'primaryOnly'` in `APP_POLICY_CONFIG`.

2. **Member Identity (`allowExternalMembers: true`)**:
   - Assumption: Coordinators can select an existing active system user OR enter an external member (full name, optional employee/national reference, phone, email).

3. **Companion Capacity Inclusion**:
   - Controlled by `capacityPolicy` (`totalTravelers` includes companions in remaining slot checks; `primaryOnly` checks primary slots only).

4. **One Coordinator Across Multiple Trip Departments**:
   - Assumption: A coordinator may coordinate multiple Trip Departments across or within trips. When multiple eligible departments exist in Member Assignment, the UI requires explicit selection rather than auto-picking one.

5. **Multiple Coordinators Per Department**:
   - Assumption: One primary coordinator (`coordinatorUserId`) is assigned per Trip Department, matching the draft schema. Extensible to a coordinator list later without UI rewrites.

6. **Companion Fields**:
   - Required: `fullName`, `relationship` (`Spouse`, `Child`, `Parent`, `Sibling`, `Other`).
   - Optional: `phone`, `identityNumber`, `dateOfBirth`, `gender`.
   - Maximum of 4 companions per primary member assignment is enforced in forms, UI, and mock provider.

7. **Document Upload (`requireDocumentOnAssignment: true`, PDF, 5 MB max)**:
   - Assumption: PDF only (`.pdf` / `application/pdf`), max 5 MB, stored as mock metadata + client-side object URL preview in frontend-first mode.

8. **Completing Departments With Unused Capacity (`allowCompleteWithUnusedCapacity: true`)**:
   - Assumption: Authorized coordinators/admins can explicitly mark a department `Completed` even when capacity remains, via confirmation dialog. First registration transitions `Pending` -> `InProgress` automatically.

9. **Closing Trip Year (`requireAllDepartmentsCompletedToClose: false`)**:
   - Assumption: Admins can close an `Open` trip via confirmation dialog. If incomplete departments exist, the confirmation dialog displays a clear warning before proceeding (can be switched to strict block via `requireAllDepartmentsCompletedToClose: true`).

10. **Delete / Withdraw Policy (`allowWithdrawAssignment: true`)**:
    - Assumption: `Draft` trips with no department allocations/assignments may be deleted (`Trip.Delete`). Assignments on an `Open` trip may be withdrawn (`MemberAssignment.Delete`), refreshing department counts. `Closed` trips lock all mutations.
