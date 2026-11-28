# Frontend Architecture Plan

## 1. Stack

**Direction and language:** English copy, global RTL layout. RTL configuration and shared directional styles are part of foundation setup, not a later polish task.
- Angular, using the latest stable version available at project start (confirm version then).
- TypeScript with strict mode.
- Standalone components and Angular Router.
- Signals for appropriate reactive state.
- `computed()` for derived state.
- Reactive Forms for complex forms.
- Bootstrap 5 for layout, grid and utilities.
- Bootstrap Icons (`bi-*`).
- Angular HttpClient for future API integration.
- Interceptors for auth token and standardized error handling.
- A chart library compatible with selected Angular version (evaluate before install).
- Mock providers/services first, replace with HTTP providers later.

Avoid unnecessary third-party libraries. Confirm package compatibility before adding dependencies.

## 2. Folder structure
```text
src/app/
  core/
    auth/
      auth.service.ts
      permission.service.ts
      permission.constants.ts
      permission.guard.ts
      token.service.ts
    config/
      api.config.ts
      navigation.config.ts
    guards/
      auth.guard.ts
      permission.guard.ts
    interceptors/
      auth.interceptor.ts
      error.interceptor.ts
    layout/
      app-layout/
      topbar/
      sidebar/
      footer/
  shared/
    components/
      data-table/
      searchable-select/
      stat-card/
      page-header/
      status-badge/
      action-dropdown/
      document-upload/
      capacity-summary/
      confirm-dialog/
      loading-state/
      empty-state/
      error-state/
    directives/
      has-permission.directive.ts
    models/
      api-response.model.ts
      page-request.model.ts
      page-result.model.ts
      table-column.model.ts
    services/
      modal.service.ts
      notification.service.ts
    utils/
  features/
    dashboard/
      pages/
      components/
      models/
      services/
    trips/
      pages/
      components/
        trip-form/
        department-trip-form/
      models/
      services/
    department-allocation/
      pages/
      components/
        coordinator-assignment-form/
      models/
      services/
    member-assignment/
      pages/
      components/
        member-form/
        companion-form/
        companion-list/
      models/
      services/
    assignment-list/
      pages/
      components/
      models/
      services/
    trip-details/
      pages/
      components/
      models/
      services/
    reports/
      pages/
      components/
      models/
      services/
  app.routes.ts
```

## 3. Responsibilities
- `core`: singleton services, application config, authentication/permission state, interceptors, shell.
- `shared`: generic reusable UI, model primitives, utilities. Generic components must not contain Trip-specific business rules.
- `features`: business pages, feature-specific components, models, services.
- Components: presentation and interaction state.
- Feature services: data access and feature operations.
- Models: explicit TypeScript types for entities, request/response DTOs, table configuration.
- Mock data provider: implements same interface as later API provider.

## 4. State approach
Use signals for local/component state where useful:
- Selected trip
- Selected department
- Search/filter state
- Loading/saving state
- Modal state
- Permission state
- Loaded data state
Use `computed()` for derived values such as permission checks and UI enablement. Do not create signals/computed for every ordinary immutable value without reason. Avoid duplicated state; derive counts from loaded data where practical.

## 5. Data service/provider strategy
Initial:
Page -> Feature service -> Mock repository/provider.
Later:
Page -> Feature service -> HttpClient API implementation.
Pages should not import mock arrays directly. Keep provider boundary so API integration replaces mocks without page rewrite.

Suggested interface style:
- TripService / TripDataProvider
- TripDepartmentService / Provider
- MemberAssignmentService / Provider
- UserSearchService / Provider
- ReportService / Provider

## 6. Routing
Use feature routes, lazy loading where appropriate.
- Dashboard route
- Trips route
- Department Allocation route
- Member Assignment route
- Assignment List route
- Trip Details route
- Reports route
Each route declares required permission(s). Guard denies/redirects if permission missing. The guard is not a backend security boundary.

## 7. Forms
Use typed Reactive Forms where suitable.
- Required and format validation.
- Numeric capacity validation.
- Companion maximum four.
- PDF MIME/extension and size checks (size threshold configurable).
- Cross-field validation for companion choice.
- Prevent duplicate save and show loading.
- Display errors in form and notification.
Business validations must also be enforced by backend when implemented.

## 8. Shared DataTable
Support:
- Generic row type
- Column configuration (key, label, sortable, type, custom cell template)
- Search/filter controls at page level or table-level configurable
- Sorting
- Pagination
- Loading/error/empty state
- Status badge
- Action dropdown
- Permission filtering of actions
- Responsive behavior
- Optional row selection
Do not make the table feature-specific.

## 9. Modal/forms
Prefer a consistent modal/dialog abstraction. Forms are standalone feature components opened from pages. Use modal for Trip form, Trip Department form, coordinator form, companion form, and confirmation. Member Assignment primary form can remain on page to support its multi-section workflow.

## 10. API integration readiness
- Define request/response DTOs in frontend.
- Central API configuration.
- HttpClient services added later.
- Auth interceptor added later when token mechanism is defined.
- Standard API error mapping.
- Keep file upload service abstraction.
- Do not couple components to exact backend implementation or ORM/domain entities.

## 11. Frontend quality
- Strict TypeScript.
- Consistent naming.
- Avoid giant components.
- Avoid duplicated forms.
- Use accessible labels and keyboard focus.
- Use responsive layout.
- Run build after each phase.
- Document assumptions and TODOs.

## 12. RTL implementation
- Configure global document direction as RTL at application root.
- Use logical CSS properties and avoid hard-coded left/right styling.
- Create a small set of directional utilities/tokens for inline start/end spacing, alignment, and positioning.
- For LTR content (identifiers, emails, URLs, file names, phone numbers), isolate direction explicitly.
- Validate Bootstrap components in RTL; use the RTL-compatible Bootstrap stylesheet/build where appropriate and check installed version support.
- Do not manually flip every icon. Only direction-sensitive icons (back/forward, chevrons, navigation arrows) should be mirrored or selected appropriately.
