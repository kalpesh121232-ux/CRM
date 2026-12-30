# SargCRM project memory

## Required stack and project rules

- Frontend: React, TypeScript, Vite, Tailwind, lucide-react, and React Router in `frontend/`.
- Backend: Java 21, Spring Boot 3, MySQL 8, JPA, and Flyway in `backend/`.
- MySQL is the only application database. Do not add Supabase, Firebase, or a Node backend.
- Schema changes are versioned Flyway migrations; Hibernate uses `ddl-auto=validate`.
- Secrets belong in an untracked `.env.local`; never commit credentials, database dumps, or employee photos.
- Keep authorization enforced in the backend as well as in frontend routes and navigation.
- All API-driven UI must show loading, empty, retry/error, and offline states without fabricated records.
- Time is stored as UTC instants and business-day rules use Asia/Kolkata with an injected `Clock`.

## Product scope

Implement the nine phases in `docs/SargCRM_Bolt_Prompt_v3.pdf` in order. The roles are Admin, HR, Project Manager, Team Leader, and Employee. See the specification for module scope and permission boundaries. AWS deployment is documentation-only; do not deploy.

## Verification

- Frontend: `cd frontend && npm ci && npm run typecheck && npm run lint && npm run build`.
- Backend: run `mvn verify` from `backend/` with Java 21 and a reachable MySQL 8 database.
- Mark backend capabilities as tested only after a real MySQL-backed test passes.
