# UX/UI Plan

**Global direction:** English UI, RTL layout. All page layouts, forms, tables, dialogs, menus, and shell components must follow RTL. See `09-RTL-AND-DESIGN-GUARDRAILS.md` for mandatory implementation and visual style rules.

## 1. Application shell
Shared layout across all authenticated pages:
- Top bar: app name/logo, sidebar collapse control, logged-in user/profile, notification placeholder, logout.
- Sidebar: permission-filtered navigation.
- Main content: route-specific page.
- Footer: application name/version/copyright/environment.
- Responsive behavior: sidebar collapses on smaller screens; tables/forms adapt or allow intentional horizontal scrolling.

## 2. Navigation proposal
- Dashboard
- Trips
- Department Allocation / Coordinator Assignment
- Member Assignment
- Assignment List
- Trip Details
- Reports

Navigation entries require permission codes. Do not show a link if permission is absent. The route itself must also have a guard.

## 3. Dashboard
Pure statistics and visualization; no data tables.
Cards:
- Total Trips
- Draft Trips
- Open Trips
- Closed Trips
- Total Capacity
- Allocated Capacity
- Primary Members
- Companions
- Total Travelers
- Remaining Capacity
Charts:
- Trip status distribution
- Capacity/registration overview
- Optional department completion visualization
Dashboard data should be summarized and responsive.

## 4. Trips page
Page header with title and permission-controlled Add Trip button.
Search by trip name/year/status.
Reusable table columns:
- Trip Name
- Year
- Total Capacity
- Allocated
- Registered/Travelers (label depends on finalized capacity policy)
- Remaining
- Status
- Actions
Row action dropdown, permission + state controlled:
- View
- Edit
- Add Department Trip
- Open Trip
- Close Trip
- Delete only if approved
Add Trip modal fields:
- Name
- Year
- Total capacity
- Description optional
Status default Draft.
Department Trip modal:
- Department searchable selection
- Allocated capacity
- Optional description
Validation and confirmation states required.

## 5. Department Allocation page
Filter panel:
- Searchable Trip Year select
- Search button
After selecting/loading:
- Trip summary card
- Capacity summary
- Department allocation table:
  Department, allocated capacity, coordinator, registered, remaining, status, actions
Assign/change coordinator modal:
- Trip/department context
- Searchable eligible user select
- Save/cancel
Action visibility permission-based.

## 6. Member Assignment page
Search/select coordinator/member context. After selection, load coordinator's eligible Trip Departments.
If coordinator has more than one eligible Trip Department, provide selection rather than silently selecting one.
Full-width Trip Department card:
- Trip name/year/status
- Department name
- Allocated capacity
- Primary members registered
- Companions registered
- Total travelers
- Remaining count
- Coordinator
Member registration:
- Primary member selection or entry based on approved member model
- With Companions / Without Companions choice
- Companion section appears only when With Companions selected
- Add Companion button, maximum 4
- Companion forms use modal recommended; display added companions as cards with edit/remove
- PDF/document upload area
- Review/save assignment
Provide validation, upload progress, errors, success feedback, disabled state while saving.

## 7. Assignment List page
Filters:
- Searchable Trip Year select
- Searchable Department select (may be dependent on Trip)
- Search button
Table:
- Primary member
- Employee ID (if applicable)
- Coordinator
- Companion count
- Document indicator
- Registration date
- Actions
Actions:
- View
- Show Companions
- Edit primary assignment
- Edit companions
- View/download document
- Delete/withdraw if approved
Companion list should show relationship and allowed details. Companion edits should be permission-gated.

## 8. Trip Details page
Overview cards, department progress bars, coordinator/capacity summaries.
Proposed tabs:
- Overview
- Departments
- Members
- Documents
- Activity (future)
Use read-oriented design; provide links to operational pages when authorized.

## 9. Reports page
Select Trip Year, then report cards:
- Trip Summary
- Department
- Primary Members
- Companions
- Full Trip
Actions: preview/generate/export PDF/Excel based on permission. Backend export is later; frontend initially shows a mock preview or placeholder state.

## 10. Reusable UI components
- PageHeader
- StatCard
- SearchInput
- SearchableSelect
- DataTable (dynamic columns, sorting, paging, custom cells)
- TableActionDropdown
- StatusBadge
- Modal/dialog abstraction
- ConfirmDialog
- CapacitySummary
- DocumentUpload
- CompanionCard/List
- LoadingState
- EmptyState
- ErrorState
- Notification/toast service

## 11. Design system
Use Bootstrap 5 grid/utilities and Bootstrap Icons. Define consistent:
- Spacing
- Typography
- Border radius
- Colors/status colors
- Button variants
- Form control sizes
- Modal sizes
- Table density
- Focus/keyboard states
Use CSS variables/theme tokens rather than scattering colors. Avoid excessive gradients, shadows, or inconsistent custom styling. Responsive, accessible controls and labels.

## 12. Interaction rules
- Search selects should support keyboard interaction and clear selection.
- Search forms should not trigger data fetch on every keystroke unless explicitly designed as autocomplete.
- Forms show field validation messages.
- Save buttons indicate loading and prevent duplicate submissions.
- Destructive/status actions use confirmation dialogs.
- Show empty, loading, error and success states for every data-dependent page.
- Maintain filters when navigating back where feasible.

## 13. RTL-specific behavior
- Set the document direction globally to RTL (`dir="rtl"`); don't implement RTL page-by-page.
- Use CSS logical properties (`margin-inline`, `padding-inline`, `inset-inline`, `border-inline`, `text-align: start/end`) instead of left/right properties.
- Sidebar placement, breadcrumbs, table action menus, modal close/placement, dropdown alignment, pagination order, form label alignment, and icons must respect RTL.
- English text remains English. Use RTL containers for layout but isolate LTR values such as email, URLs, IDs, file names, phone numbers, and code using `dir="ltr"` where needed.
- Do not reverse data semantics or column content; use a deliberate visual order.
- Test overflow and bidirectional punctuation in tables and forms.
