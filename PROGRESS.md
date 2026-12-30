# SargCRM implementation progress

## Phase 1 — Repository, backend skeleton, database, and CI

- **Done:** moved the project from `sargcrm-full-github/` to the repository root; placed the React application in `frontend/`; added root npm forwarding scripts; added a Java 21/Spring Boot backend, Flyway migration, MySQL 8 configuration, health endpoint, frontend/backend CI workflow, setup and database notes; installed/selected Java 21, Maven, Node 22, and MySQL 8 locally; created a private `.env.local` and dedicated local MySQL database user.
- **Tested:** frontend `npm ci`, root `npm run typecheck`, `npm run lint`, and `npm run build`; backend `mvn verify` using Java 21 and local MySQL 8 (1 test passed; Flyway V1 applied).
- **Remaining:** At Phase 1 completion, Phases 2–9 were pending. CI has been configured but its hosted GitHub Actions run has not yet been observed.

## Phase 2 — Authentication, setup, users, roles, and route guards

- **Done:** implemented one-time, token-protected Admin setup; BCrypt passwords; in-memory short-lived JWTs; rotating HttpOnly refresh cookies stored as hashes; login throttling and generic failures; active-user and role enforcement; password/session revocation; forced password changes for temporary passwords; Admin/HR-scoped user listing and Admin-only account changes; role-aware user, profile, and password screens.
- **Tested:** Java 21 `mvn verify` against local MySQL 8 (9 tests passed), covering setup token/one-time behavior, all five roles, forbidden operations, refresh rotation/replay rejection, password reset/change, deactivation revocation, login throttling, and actuator health. Frontend root `npm run typecheck`, `npm run lint`, and `npm run build` passed.
- **Remaining:** Phases 3–9. Hosted GitHub Actions has not yet been observed.

## Remaining phases

| Phase | Scope | Status |
|---|---|---|
| 2 | Authentication, first-admin setup, users, roles, and route guards | Done; tested locally |
| 3 | Attendance, calendar, policy, schedulers, and dashboards | Not started |
| 4 | Leave policy, balances, applications, and approvals | Not started |
| 5 | Messaging, notifications, feed, and real-time events | Not started |
| 6 | Projects, tasks, daily reports, and scope enforcement | Not started |
| 7 | Complaints, performance, hiring, onboarding, and uploads | Not started |
| 8 | Accounts and Executive Collection | Not started |
| 9 | Security review, full testing, operations/deployment docs | Not started; AWS deployment excluded |
