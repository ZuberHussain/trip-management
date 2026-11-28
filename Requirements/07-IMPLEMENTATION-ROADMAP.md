# Step-by-Step Implementation Roadmap

Frontend-first; each phase is implemented, run, reviewed, and accepted before the next phase.

## Phase 0 — Confirm requirements
- Confirm capacity policy (companions included or not).
- Confirm member identity (existing users only vs external registrations).
- Confirm coordinator cardinality.
- Confirm companion fields and required fields.
- Confirm document requirements.
- Confirm completion/closure rules.
- Confirm delete/withdraw policy.
- Confirm permission codes.
Deliverable: updated PRD/decision log.

## Phase 1 — Angular project foundation
- Create Angular app using current stable version.
- Enable strict TypeScript.
- Configure standalone components and routes.
- Install/configure Bootstrap 5 and Bootstrap Icons.
- Define design tokens/global styles.
- Set lint/build scripts and initial README.
Acceptance: clean build, starter app runs.

## Phase 2 — Shell/layout
- App layout.
- Topbar.
- Sidebar.
- Footer.
- Responsive collapse behavior.
- Route outlet and page header.
Acceptance: shell consistent on desktop/mobile, navigation placeholders work.

## Phase 3 — Permission framework
- Permission code constants/types.
- PermissionService with reactive signal.
- Mock auth users/permission sets.
- Permission directive.
- Permission route guard.
- Sidebar permission filtering.
- Permission-aware actions.
Acceptance: Admin, Coordinator, Viewer scenarios visibly differ; direct restricted route is blocked.

## Phase 4 — Shared components
- Search input.
- Searchable select.
- Generic DataTable.
- Table action dropdown.
- Status badge.
- Stat card.
- Modal/dialog abstraction.
- Confirm dialog.
- Loading/empty/error states.
- Notification service.
Acceptance: demo page verifies table features and permission-filtered action dropdown.

## Phase 5 — Dashboard
- Dashboard summary mock service.
- Statistics cards.
- Charts.
- No data table.
Acceptance: dashboard is statistics-only, responsive, correct empty/loading states.

## Phase 6 — Trips feature
- Trip models and provider/service.
- Search/list table.
- Add/edit trip modal.
- Row actions.
- Status actions and confirmations.
- Add Trip Department modal from action dropdown.
- Capacity validation.
Acceptance: mock CRUD/search/status and allocation behavior works; permissions enforced in UI.

## Phase 7 — Department allocation
- Trip searchable selection.
- Search action.
- Summary card.
- Department table.
- Coordinator assignment modal.
- Mock eligible-user search.
Acceptance: selection filters correct trip departments; coordinator assignment works and action permissions/state apply.

## Phase 8 — Member assignment
- Coordinator search/select.
- Load eligible departments.
- Select department if multiple.
- Full-width capacity summary.
- Primary member form.
- Companion toggle.
- Companion modal/card list, max 4.
- PDF upload validation and file metadata.
- Save using mock service; refresh counts.
Acceptance: all validations and capacity behavior work with mock data.

## Phase 9 — Assignment list
- Trip select.
- Department select.
- Search.
- Table.
- Show companions modal/drawer.
- Edit primary member.
- Edit companions.
- Document view/download placeholder.
- Delete/withdraw only if policy approved.
Acceptance: filtering and actions work with permission and state checks.

## Phase 10 — Trip Details
- Summary.
- Department allocation/registration overview.
- Progress.
- Proposed tabs.
- Links to assignment list with filters.
Acceptance: detail data matches mock services.

## Phase 11 — Reports UI
- Trip selection.
- Report type cards.
- Preview placeholder.
- PDF/Excel export buttons gated by permissions.
Acceptance: report selection and preview mock works; no false claim of real file generation.

## Phase 12 — Polish
- Responsive QA.
- Keyboard/accessibility.
- Consistent design.
- Error handling.
- Empty/loading/success states.
- Confirmations.
- Form validation.
- Build and lint.
- README and developer handoff.

## Phase 13 — Backend integration (future, separate plan)
- Agree API contracts.
- Implement .NET Clean Architecture/DDD.
- Authentication and permissions.
- SQL Server schema/migrations.
- Feature APIs.
- File storage.
- Replace mock provider with HttpClient provider.
- Integration validation.
- Backend and frontend authorization testing.
