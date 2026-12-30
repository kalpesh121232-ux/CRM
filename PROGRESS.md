# SargCRM implementation progress

## Phase 1 — Repository, backend skeleton, database, and CI

- **Done:** moved the project from `sargcrm-full-github/` to the repository root; placed the React application in `frontend/`; added root npm forwarding scripts; added a Java 21/Spring Boot backend, Flyway migration, MySQL 8 configuration, health endpoint, frontend/backend CI workflow, setup and database notes; installed/selected Java 21, Maven, Node 22, and MySQL 8 locally; created a private `.env.local` and dedicated local MySQL database user.
- **Tested:** frontend `npm ci`, root `npm run typecheck`, `npm run lint`, and `npm run build`; backend `mvn verify` using Java 21 and local MySQL 8 (1 test passed; Flyway V1 applied).
- **Remaining:** Phases 2–9. CI has been configured but its hosted GitHub Actions run has not yet been observed.

## Remaining phases

| Phase | Scope | Status |
|---|---|---|
| 2 | Authentication, first-admin setup, users, roles, and route guards | Not started |
| 3 | Attendance, calendar, policy, schedulers, and dashboards | Not started |
| 4 | Leave policy, balances, applications, and approvals | Not started |
| 5 | Messaging, notifications, feed, and real-time events | Not started |
| 6 | Projects, tasks, daily reports, and scope enforcement | Not started |
| 7 | Complaints, performance, hiring, onboarding, and uploads | Not started |
| 8 | Accounts and Executive Collection | Not started |
| 9 | Security review, full testing, operations/deployment docs | Not started; AWS deployment excluded |
