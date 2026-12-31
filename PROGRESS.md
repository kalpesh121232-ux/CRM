# SargCRM implementation progress

## Phase 1 — Repository, backend skeleton, database, and CI

- **Done:** moved the project from `sargcrm-full-github/` to the repository root; placed the React application in `frontend/`; added root npm forwarding scripts; added a Java 21/Spring Boot backend, Flyway migration, MySQL 8 configuration, health endpoint, frontend/backend CI workflow, setup and database notes; installed/selected Java 21, Maven, Node 22, and MySQL 8 locally; created a private `.env.local` and dedicated local MySQL database user.
- **Tested:** frontend `npm ci`, root `npm run typecheck`, `npm run lint`, and `npm run build`; backend `mvn verify` using Java 21 and local MySQL 8 (1 test passed; Flyway V1 applied).
- **Remaining:** At Phase 1 completion, Phases 2–9 were pending. CI has been configured but its hosted GitHub Actions run has not yet been observed.

## Phase 2 — Authentication, setup, users, roles, and route guards

- **Done:** implemented one-time, token-protected Admin setup; BCrypt passwords; in-memory short-lived JWTs; rotating HttpOnly refresh cookies stored as hashes; login throttling and generic failures; active-user and role enforcement; password/session revocation; forced password changes for temporary passwords; Admin/HR-scoped user listing and Admin-only account changes; role-aware user, profile, and password screens.
- **Tested:** Java 21 `mvn verify` against local MySQL 8 (9 tests passed), covering setup token/one-time behavior, all five roles, forbidden operations, refresh rotation/replay rejection, password reset/change, deactivation revocation, login throttling, and actuator health. Frontend root `npm run typecheck`, `npm run lint`, and `npm run build` passed.
- **Remaining:** Phases 3–9. Hosted GitHub Actions has not yet been observed.

## Phase 3 — Attendance, calendar, policy, schedulers, and dashboards

- **Done:** added MySQL-backed attendance sessions and a configurable policy; server-side idempotent check-in/out; Monday-based weekly totals; regular/overtime separation; scheduled checkout and overnight splitting with startup recovery; overtime review and audited Admin/HR corrections; holiday/off-day/working-Saturday overrides; team attendance, CSV export, dashboards, weekly/monthly history, and role-protected frontend screens.
- **Tested:** Java 21 `mvn verify` against MySQL 8 passed (17 tests), including the exact 09:29/09:30 and 18:30 boundaries, re-check-in as overtime, Sunday/off-Saturday/working-Saturday behavior, missed-job recovery, a 12+ hour overtime review/correction, the one-open-session database constraint, and team API access controls. Frontend typecheck and production build passed; lint passed with the existing AuthContext Fast Refresh warning plus a hook-dependency warning now fixed.
- **Remaining:** Phases 5–9. Hosted GitHub Actions has not yet been observed.

## Phase 4 — Leave policy, balances, applications, and approvals

- **Done:** added configurable annual paid/sick leave entitlements, transactionally reserved pending days and updated approved balances, cross-year balance allocation, working-day counting using the office calendar, date/overlap/balance checks, sick-certificate validation and private storage, role-scoped request/attachment access, approval rules, leave UI, and API documentation.
- **Tested:** Java 21 `mvn verify` against MySQL 8 passed (23 tests total, including 6 leave integration tests); Flyway V4 applied successfully. Frontend typecheck and production build passed; lint passed with the existing AuthContext Fast Refresh warning.
- **Remaining:** Phases 5–9. Hosted GitHub Actions has not yet been observed.

## Phase 5 — Messages, notifications, feed, and real-time events

- **Done:** added General Chat and one-to-one private conversations, server-enforced member-only history and downloads, validated private image/PDF/Office attachments, delivery/read receipts, persisted per-user notifications and unread counts, a live company feed, responsive UI, and JWT-authenticated STOMP user queues. Updates are published after transaction commit.
- **Tested:** Java 21 `mvn verify` against MySQL 8 passed (27 tests total), including private access denial, receipts/unread counts, attachment signature/download permissions, feed authorization, and two live websocket clients where an unrelated third client receives no private event. Frontend typecheck and production build passed; lint passed with the existing AuthContext Fast Refresh warning.

## Phase 6 — Projects, tasks, daily reports, and scope enforcement

- **Done:** added project and module management, scoped project visibility, member-assigned tasks, task status and comments, daily reports with blockers and next plans, project/task/report attachments, and private file downloads. Admins, project managers, team leaders, and employees see only the projects and records their role permits; employees can update only their assigned tasks and see only their own reports.
- **Tested:** `mvn verify` against local MySQL 8 passed (29 tests total), including project/task/report scope, unauthorized assignees and outsiders, status changes, duplicate daily reports, attachment access, and manager-only project creation. Frontend typecheck, lint, and production build passed; lint reports the existing AuthContext Fast Refresh warning.
- **Remaining:** Phases 7–9. Hosted GitHub Actions has not yet been observed.

## Phase 7 — Complaints, performance, hiring, onboarding, and uploads

- **Done:** added anonymous complaints with Admin/HR review and resolution; role-scoped performance summaries and project-bound manager reviews; an Admin/HR candidate pipeline with validated private resume uploads; and employee onboarding checklists with private document uploads. Employees can view and complete their own onboarding items; project managers and team leaders can review only staff on their projects.
- **Tested:** `mvn verify` against local MySQL 8 passed (32 tests total), including complaint identity privacy and workflow authorization, project-scoped performance reviews, candidate pipeline restrictions, onboarding completion, and private file access. Frontend typecheck, lint, and production build passed; lint reports the existing AuthContext Fast Refresh warning.
- **Remaining:** Phases 8–9. Hosted GitHub Actions has not yet been observed.

## Phase 8 — Accounts and Executive Collection

- **Done:** added Admin-only company accounts, an append-only income/expense ledger with derived balances and audited writes, date-bounded summaries, expiring one-time public collection links stored only as SHA-256 hashes, public business/GP intake, and private PNG/JPEG attachments. Link consumption and submission creation are transactional; the public form and received data are cache-disabled.
- **Tested:** `mvn verify` against local MySQL 8 passed (33 tests total), including Admin-only finance access, balance calculations, hashed tokens, unauthenticated public form access, single-use submission, and private photo authorization. Frontend typecheck, lint, and production build passed; lint reports the existing AuthContext Fast Refresh warning.
- **Remaining:** Phase 9. Hosted GitHub Actions has not yet been observed; AWS deployment remains excluded.

## Phase 9 — Security review and operations

- **Done:** reviewed the Phase 7–8 changes for exploitable vulnerabilities (none found); added provider-neutral deployment, release, backup, and monitoring guidance; documented setup and API behavior; added audited Admin revocation for active, unused collection links.
- **Tested:** final `mvn -f backend/pom.xml verify` against local MySQL passed (34 tests, no failures or errors), including revocation and rejection of revoked links. Frontend typecheck, lint, and production build passed; lint reports the existing AuthContext Fast Refresh warning. `git diff --check` passed.
- **Remaining:** AWS deployment remains excluded. GitHub Actions passed for the Phase 9 implementation commit.

## Remaining phases

| Phase | Scope | Status |
|---|---|---|
| 2 | Authentication, first-admin setup, users, roles, and route guards | Done; tested locally |
| 3 | Attendance, calendar, policy, schedulers, and dashboards | Done; tested locally |
| 4 | Leave policy, balances, applications, and approvals | Done; tested locally |
| 5 | Messaging, notifications, feed, and real-time events | Done; tested locally |
| 6 | Projects, tasks, daily reports, and scope enforcement | Done; tested locally |
| 7 | Complaints, performance, hiring, onboarding, and uploads | Done; tested locally |
| 8 | Accounts and Executive Collection | Done; tested locally |
| 9 | Security review, full testing, operations/deployment docs | Done; hosted CI passed; AWS deployment excluded |

## Role-testing Fix Plan — requested batches

### Batch 1 — C1–C6, R1–R6: Partial

- **Implemented:** C1–C6 changes cover authenticated-request refresh/retry (including downloads), General Chat deduplication and uniqueness, message read-receipt membership checks, server-backed attendance actions, leave-aware attendance summaries, and year-independent pending approval counts. R3 feed management is limited to Admin/HR; R4 permits project managers to create projects without a team leader while retaining project/member task scope.
- **Tested:** `mvn -f backend/pom.xml -Dtest=RoleRulesIntegrationTest,CommunicationIntegrationTest,ProjectIntegrationTest,LeaveIntegrationTest test` passed (19 tests). `npm run typecheck`, `npm run lint`, and `npm run build` passed; lint reports the existing AuthContext Fast Refresh warning.
- **Not complete/verified:** R2's Admin-account edit denial is covered by `RoleRulesIntegrationTest`, but the associated HR profile-detail editing is deferred to Batch 4/P1. The exact R5/R6 acceptance criteria need confirmation against the Fix Plan PDF before they can be marked done. No interactive browser test of token refresh has been performed.
- **Database safety:** An earlier attempt to run `AuthenticationIntegrationTest` against the configured application database failed because its setup deletes identity/audit data and then hit an existing leave-balance foreign-key constraint. It removed conversation memberships before failing; those memberships were reconstructed from active users and private-conversation keys. The test also issues broad deletes against audit, login, refresh-token, password-reset, and employee-profile tables, so do not rerun it against the application database. The state of rows removed from those tables cannot be confirmed without a backup. Future integration runs must use an isolated test database.
- **Blocked:** The workspace contains `docs/SargCRM_Bolt_Prompt_v3.pdf`, but not `docs/SargCRM_Fix_Plan.pdf`; the remaining issue descriptions cannot be safely inferred. Batch 1 and later batches remain pending exact-plan confirmation.
