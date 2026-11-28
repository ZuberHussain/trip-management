# Annual Trip Management System (ATMS) — Documentation Pack

This documentation pack is the source of truth for planning and implementing the Annual Trip Management System. It is intended to be read by Claude Code before implementation.

## Scope and order
1. `01-PRD.md` — product scope, roles, requirements, business flow, decisions.
2. `02-UX-UI-PLAN.md` — shell, navigation, page-by-page UI behavior.
3. `03-FRONTEND-ARCHITECTURE.md` — Angular architecture, folders, state, services.
4. `04-PERMISSIONS.md` — permission codes, reactive permission handling, UI rules.
5. `05-DATABASE-PLAN-ERD.md` — conceptual entities, relationships, capacity calculations.
6. `06-API-CONTRACT-DRAFT.md` — proposed future API contracts.
7. `07-IMPLEMENTATION-ROADMAP.md` — incremental implementation phases and acceptance checks.
8. `08-CLAUDE-CODE-INSTRUCTIONS.md` — instructions to the AI coding agent.

## Critical UI requirement: English + RTL
- All interface copy remains English; do not translate UI labels into Arabic.
- The complete app layout is RTL for the Arabic client: navigation, alignment, forms, tables, dropdowns, modals, pagination, and reading order.
- Use semantic direction handling and CSS logical properties; do not fake RTL by rotating or manually reversing elements.
- Follow `09-RTL-AND-DESIGN-GUARDRAILS.md` to prevent generic AI-generated visual design.

## Project direction
- Frontend first.
- Angular + TypeScript.
- ASP.NET Core Web API later.
- Backend planned with DDD and Clean Architecture.
- SQL Server planned.
- Permission-driven navigation, page access, and action visibility are essential.
- Use mock data initially behind service/provider abstractions; later replace with API integration without rewriting page components.

## Business decisions pending confirmation
Do not silently treat these as finalized:
1. Does a department capacity count total people (primary members + companions), or primary members only?
2. Can coordinators select existing system members only, or register non-system/external members too?
3. Are companions subject to the same trip/department capacity as primary members?
4. Can one coordinator be responsible for multiple Trip Departments?
5. Are departments allowed to be assigned more than one coordinator?
6. Which companion fields are required? Proposed fields are full name, relationship, and optional contact/identity details.
7. Are PDF documents required for every primary assignment? Is only PDF allowed, or should other document types be supported?
8. Can departments be marked complete with unused capacity?
9. Is Trip Year closing permitted only after all departments are complete, or can an admin override?
10. Are trip/department/member records deletable, or should they be archived/soft-deleted?

Where these are undecided, use clearly labeled assumptions and avoid hard-coding irreversible behavior.
