# Instructions for Claude Code

Read all documentation files in this folder before writing code. They form the product/technical requirements. Use them as context, not as permission to invent unresolved business rules.

## Mandatory design constraints
- The client is Arabic-speaking, but the user/owner does not read Arabic. All app copy MUST be English-only.
- Entire application layout MUST be RTL globally. This is not optional and not a per-page setting.
- Follow `09-RTL-AND-DESIGN-GUARDRAILS.md` closely. It is a design quality gate, not a suggestion.
- Avoid generic AI-generated visual slop: no gratuitous gradients, glassmorphism, giant pill controls, oversized rounded cards, decorative blobs, emoji icons, random shadows, excessive whitespace, fake data visualizations, or inconsistent spacing.
- Use a restrained enterprise admin design with clear hierarchy, purposeful density, consistent typography, a small color palette, subtle borders, and real functional states.
- Before considering a page done, check RTL behavior, English text direction, responsive layout, keyboard usability, and visual consistency.

## Priority
1. `01-PRD.md`
2. `02-UX-UI-PLAN.md`
3. `03-FRONTEND-ARCHITECTURE.md`
4. `04-PERMISSIONS.md`
5. `05-DATABASE-PLAN-ERD.md`
6. `06-API-CONTRACT-DRAFT.md`
7. `07-IMPLEMENTATION-ROADMAP.md`

## Work style
- Frontend first; do not implement backend yet.
- Build one roadmap phase at a time.
- Before each phase, summarize its scope and files expected to change.
- Do not skip ahead or generate the entire app in one shot.
- After each phase, run the build and report errors/results.
- Ask for review/approval before proceeding to the next major phase when working interactively.
- Keep code understandable and modular, with clear naming and comments for non-obvious behavior.
- Use current Angular stable at setup time; check package compatibility.
- Use standalone components, strict TypeScript, feature-based architecture.
- Bootstrap 5 and Bootstrap Icons.
- Prefer Angular Signals where useful; computed values for derived state.
- Use typed Reactive Forms for complex forms.
- Avoid unnecessary packages.
- Do not build a giant component or giant service.
- Do not put business feature logic inside generic shared components.
- Do not duplicate permission checks with scattered strings. Use centralized permission constants/service.
- Every page, sidebar link, button, and table action is permission-driven.
- Permission visibility must also account for current business state (e.g. Draft/Open/Closed).
- Frontend permission checks are UX only; backend authorization is mandatory later.
- Mock data is accessed through feature services/providers, never directly in page components.
- Keep service/provider boundaries so mock data can later be replaced by HttpClient without rewriting UI.
- Use realistic mock data for trips, departments, users, coordinators, assignments, companions, permissions.
- Do not silently decide unresolved business rules. Record assumptions and ask when a decision affects implementation.
- Dashboard must be statistics/charts only, no datatables.
- Trips page uses searchable table and action dropdown; Add Trip modal and Add Department Trip modal.
- Department Allocation page selects trip, then shows departments and coordinator assignment modal.
- Member Assignment page selects coordinator, loads assigned Trip Departments, shows full-width summary, member form, companion toggle, maximum four companions, and document upload.
- Assignment List selects trip and department, displays assignments, supports companion viewing and permission-based edit actions.
- Trip Details is a read-oriented overview with progress.
- Reports page offers report selection and export UI placeholders.
- Provide loading, empty, error, success, validation and confirmation states.
- Use responsive/accessibility-conscious design.
- Do not claim real PDF/Excel generation or API persistence when using mock data.

## Suggested first response after reading
1. List the documentation read.
2. Point out any conflicting/unresolved requirements.
3. Start Phase 1 only.
4. Report changed files and build result.

## RTL and visual-quality gate
- Global root direction is RTL from the first shell commit.
- Keep all copy English. Do not invent Arabic labels.
- Use CSS logical properties, RTL-compatible Bootstrap setup, and isolate LTR values.
- No page is accepted if it only looks good in an LTR screenshot.
- Do not create all pages as the same generic card grid; page layouts should match their task (tables, filters, forms, statistics, details).
- Do not add visual decoration unless it improves hierarchy or interaction.
- Use Bootstrap Icons, not emoji as interface icons.
