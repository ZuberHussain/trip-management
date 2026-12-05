# Trip Management System — Frontend

Angular 20 frontend for the Trip Management System. Built frontend-first with mock providers; backend integration is a separate future phase.

## Tech Stack

- **Framework:** Angular 20 (standalone components, strict TypeScript)
- **UI:** Bootstrap 5 + Bootstrap Icons
- **State:** Angular Signals (no NgRx)
- **Forms:** Reactive Forms
- **Routing:** Lazy-free route config with permission guards
- **Testing:** Karma + Jasmine (unit), no e2e framework configured

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Install

```bash
npm install
```

### Run dev server

```bash
npm start
# or: ng serve
```

Open `http://localhost:4200/`. The app auto-reloads on source changes.

### Build

```bash
npm run build
```

Output goes to `dist/trip-management/`. Production build optimizes for performance.

### Watch (dev build)

```bash
npm run watch
```

### Tests

```bash
npm test
```

## Project Structure

```
src/app/
  core/
    auth/        — AuthService (mock profiles), PermissionService, permission constants, token service
    config/      — API config (capacity policy), navigation config
    data/        — domain models, capacity utils, MockAtmsStore (in-memory mock data)
    guards/      — authGuard, permissionGuard
    interceptors/ — auth, error interceptors
    layout/      — app layout, topbar, sidebar, footer
    pages/       — login, access-denied
  features/
    dashboard/           — statistics cards + charts (no tables)
    trips/               — trip CRUD, status actions, department allocation modal
    department-allocation/ — trip selection, capacity summary, coordinator assignment, capacity edit
    member-assignment/    — coordinator/dept selection, primary member form, companions, document upload
    assignment-list/      — trip/department filters, assignment table, companion viewer
    trip-details/         — trip summary, capacity distribution, department tabs
    reports/              — report type cards, preview, export placeholders
  shared/
    components/  — DataTable, SearchableSelect, SearchInput, ModalDialog, ConfirmDialog,
                   StatusBadge, StatCard, CapacitySummary, DocumentUpload, Empty/Loading/Error states
    directives/  — hasPermission
    models/      — page request/result, table column, API response
    services/    — NotificationService, ModalService
    utils/       — date formatting helpers
```

## Architecture Conventions

### Provider / Service split

Each feature has three layers:

1. **Models** (`features/<name>/models/`) — DTOs and draft types.
2. **Provider** (`features/<name>/services/<name>.provider.ts`) — data access boundary. Defines an interface, an injection token, and a mock implementation backed by `MockAtmsStore`.
3. **Service** (`features/<name>/services/<name>.service.ts`) — thin wrapper the page injects. Never import the store directly in pages.

When moving to a real backend, replace the mock provider with an `HttpClient`-based provider. The page and service stay unchanged.

### Permission system

- Permission codes live in `core/auth/permission.constants.ts` (single source of truth).
- `PermissionService` exposes a reactive signal and `hasPermission(code)`.
- `hasPermission` structural directive gates template blocks.
- `permissionGuard` blocks restricted routes and redirects to `/access-denied` or `/login`.
- Sidebar items are filtered by `requiredPermissions`.
- Role switching is mocked via `AuthService.loginAsMockUser(profile)` (Admin / Coordinator / Viewer).

### Mock auth profiles

`AuthService` auto-restores a session as **Admin** on startup. Switch profiles via the topbar role switcher to test Coordinator and Viewer scenarios.

### RTL & English-only constraints

- `index.html` sets `dir="rtl"`.
- Use logical CSS properties (`margin-inline`, `padding-inline`, `border-inline-start`) — never `left`/`right`.
- Numeric/identifier values (IDs, dates, capacities, phone numbers) are wrapped in `.ltr-value` so they render left-to-right inside RTL text.
- All UI copy is English only.

### Capacity policy

`APP_POLICY_CONFIG.capacityPolicy` controls whether companions count toward capacity (`'primaryOnly'` vs `'totalTravelers'`). Toggle it in `core/config/api.config.ts`.

## Available Routes

| Route | Permission |
|-------|------------|
| `/dashboard` | `Dashboard.View` |
| `/trips` | `Trip.View` |
| `/department-allocation` | `TripDepartment.View` |
| `/member-assignment` | `MemberAssignment.Create` |
| `/assignment-list` | `MemberAssignment.View` |
| `/trip-details` | `TripDetails.View` |
| `/reports` | `TripReport.View` |
| `/login` | public |
| `/access-denied` | public |

## Roadmap Status

Phases 0–12 (frontend) are complete. Phase 13 (backend integration: .NET Clean Architecture, SQL Server, HttpClient providers, file storage) is a separate future plan.

See `Requirements/07-IMPLEMENTATION-ROADMAP.md` for the full breakdown and `docs/implementation-guides/` for step-by-step feature guides.

## Implementation Guides

- `docs/implementation-guides/department-allocation-guide.md`
- `docs/implementation-guides/member-assignment-guide.md`

## Notes

- No ESLint is configured; `ng build` is the primary verification (strict TypeScript + Angular template checking).
- Bundle budget is set to 1 MB initial (currently ~1.08 MB — non-blocking warning).
- `ASSUMPTIONS.md` records the confirmed business rules (capacity policy, external members, coordinator cardinality, companion fields, document requirements, completion/closure rules, delete/withdraw policy).
