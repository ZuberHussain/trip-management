# RTL and Anti-Slop Design Guardrails

This file is mandatory for implementation and visual review. The target is a credible, polished enterprise application for an Arabic-speaking client, with English UI copy and RTL layout.

## 1. Language and direction
- All interface text is English. No Arabic labels, placeholder text, mock names, validation copy, or menu labels unless explicitly requested.
- Entire application is RTL: root document, shell, sidebar, content alignment, form flow, table controls, dialogs, menus, pagination, and breadcrumbs.
- Set `dir="rtl"` at the application root/document. Do not set direction independently on each page unless a specific content field requires LTR.
- English text in an RTL interface is acceptable. For mixed-direction strings, use appropriate isolation.
- Set `dir="ltr"` on identifiers, email addresses, URLs, phone numbers, file names, code, and other values that are naturally LTR.
- Use `text-align: start/end`, not `left/right`, where possible.

## 2. RTL technical rules
- Use CSS logical properties: `margin-inline-start/end`, `padding-inline-start/end`, `inset-inline-start/end`, `border-inline-start/end`, `inline-size`, `block-size`.
- Avoid physical `left`, `right`, `margin-left`, `padding-right` etc. unless a physical placement is genuinely needed and documented.
- Choose and configure an RTL-compatible Bootstrap build/stylesheet. Verify installed Bootstrap version and its RTL support before assuming a file path.
- Test dropdown/menu alignment, modal close button, sidebar position, table action menus, pagination, breadcrumbs, form layout, and responsive collapse.
- Do not blindly mirror icons. Mirror only direction-dependent symbols (back/forward arrows, directional chevrons, navigation arrows). Icons for actions (edit, delete, download, search) should not be mirrored.
- Avoid changing data order or semantic order just to make the layout look RTL. Define the visual order intentionally.
- Use bidi isolation or LTR wrappers for mixed English text and values to prevent punctuation/number ordering glitches.

## 3. Anti-slop visual principles
Aim for a carefully designed, restrained enterprise admin product—not a generic AI landing page.

### Layout
- Establish a clear grid and alignment system.
- Use consistent spacing tokens (e.g. 4/8/12/16/24/32px scale).
- Use intentional page density. Data-management pages should be comfortably dense and efficient, not padded like marketing pages.
- Use page-specific layouts: dashboard statistics, searchable table pages, multi-step/section form pages, read-oriented details, and report selection should not all look like identical card grids.
- Keep page headers compact and clear. Breadcrumbs are optional only when they help orientation.
- Avoid unnecessary decorative hero sections.

### Color and surfaces
- Use a restrained palette: one primary brand color, neutral surfaces, text colors, and semantic status colors.
- Prefer solid surfaces, subtle borders, and limited shadows.
- No gradients by default. Only use one if explicitly justified by brand/design context and applied sparingly.
- No glassmorphism, neon, glowing borders, decorative background blobs, or random accent colors.
- Status colors must be consistent across all pages and accompanied by text labels (not color alone).

### Typography
- Use one clean, readable font family (or a purposeful two-font pairing if justified).
- Establish typography scale for page titles, section headings, body, labels, table content, and helper text.
- Avoid oversized page titles and tiny secondary text.
- Do not use excessive bold text.

### Components
- Use consistent button hierarchy: primary for main action, secondary for alternatives, subtle/tertiary for low-priority actions, danger for destructive actions.
- Avoid giant pill buttons and overly rounded everything. Use modest, consistent radii.
- Inputs, selects, buttons, tables, modals, badges, and dropdowns must share consistent sizing and spacing.
- Use Bootstrap Icons (or one selected icon set), not emoji as UI icons.
- Avoid icon-only controls without accessible labels/tooltips.
- Keep table action dropdowns compact and aligned consistently.
- Use reusable components, but don't force every page into a generic component template if it harms usability.

### Dashboard
- It is a statistics dashboard only—no data tables.
- Do not create fake charts just to fill space. Use charts only when they communicate a real metric or comparison.
- Avoid a wall of identical statistic cards. Prioritize metrics, group related values, and use varied but consistent visual hierarchy.
- Avoid fabricated percentages, trend indicators, or comparisons when mock data does not support them.

### Forms and dialogs
- Form layouts should be logical and compact with clear labels.
- Use inline validation near fields.
- Avoid modal forms that become too long; consider a larger modal or dedicated page if a workflow is complex.
- Confirmation dialogs must explain the action and consequence in plain English.
- File upload must show accepted types and constraints, selected file details, remove/replace behavior, and validation feedback.

### Responsive and accessibility
- Support desktop-first admin use but ensure tablet/mobile layouts remain usable.
- At small widths, sidebar can collapse; tables may use deliberate horizontal scrolling or a suitable compact view.
- Maintain visible focus styles, keyboard navigation, proper labels, semantic headings, and contrast.
- Do not communicate state solely through color.

## 4. Review checklist (required before each phase completion)
- [ ] English-only text.
- [ ] Root application and page layout are RTL.
- [ ] Sidebar placement and navigation flow are correct in RTL.
- [ ] Direction-sensitive icons are handled correctly; action icons are not flipped.
- [ ] LTR values (IDs, emails, URLs, phones, filenames) are isolated and readable.
- [ ] Logical CSS properties are used instead of physical left/right rules.
- [ ] No gratuitous gradients, glass effects, blobs, giant pills, random shadows, emoji UI icons, or decorative filler.
- [ ] Layout is task-specific and not a repetitive card grid.
- [ ] Spacing, typography, surfaces, buttons, status badges, and table density are consistent.
- [ ] Loading, empty, error, success, and validation states are present where needed.
- [ ] Responsive and keyboard/accessibility checks are completed.
- [ ] Build succeeds and screenshot/visual review has been performed.

## 5. AI agent behavior
- Do not use your default design style without consulting this file.
- Before implementation, briefly state the visual approach and key layout decisions.
- Do not redesign requirements without asking.
- If a visual pattern is uncertain, prefer a restrained, conventional enterprise pattern over trendy decoration.
- Build and review the shell first, then use it as the design reference for every feature.
- Fix inconsistent visual details instead of adding more decoration.
