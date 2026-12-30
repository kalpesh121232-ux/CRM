# Project memory

## Product intent & audience

- HR/workforce management web app (Marathi-language UI) for organizations; admins and employees.
- Modules: Dashboard, Notifications, Messages, Hiring, Onboarding, Leave, Attendance, Attendance overview, Tasks, Performance, Accounts, Collection, Users, Complaints (14 routed pages).
- Core flows live: login (email + password), signup (/setup), check-in/check-out writing real times to the backend; no mock/sample data.

## Brand personality & voice

- UI copy is in Marathi; professional, work-tool tone.

## Visual design & UX direction

- Role-aware sidebar navigation; ADMIN/HR-only route gating.
- Dashboard includes check in/out, weekly progress, team directory.
- Known minor: harmless fast-refresh warning remains after build.

## Decisions, constraints & rationale

- Stack: Vite (React) frontend + Supabase backend; env vars `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` required (see `.env.example`; app shows graceful error instead of blank page if missing).
- Supabase tables: `profiles`, `attendance_sessions` with RLS — each user sees only their own attendance.
- First account auto-becomes ADMIN; subsequent signups become EMPLOYEE.
- User roles must be read from the database (earlier UI-only role bug fixed).
- Quality gates: typecheck, lint, production build all passing.
- Next phase: build real record lists/forms for the 13 module pages (leave apply, tasks, complaints, etc.).

## Open questions & assumptions

- Assumed single Supabase project, empty at start; migrations created from scratch.
- Unresolved: whether later signups need admin approval, and HR-vs-ADMIN permission split beyond current route gating.