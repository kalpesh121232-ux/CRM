# Sarg Softech CRM — frontend

React + TypeScript + Vite single-page app for the SargCRM workspace, backed by Supabase (Postgres + Auth).

## What works today

- Email/password sign in and sign up (first account becomes ADMIN, later accounts EMPLOYEE)
- Role-aware sidebar and routes for ADMIN / HR / PROJECT_MANAGER / TEAM_LEADER / EMPLOYEE
- Live dashboard: check in / check out, weekly attendance, team directory — all stored in Supabase
- Honest empty/error states: the app never shows sample or fake records

## Modules (routing + role guards in place, record views land next)

Notifications, Messages, Hiring, Onboarding, Leave management, My attendance,
Attendance overview, Tasks & reports, Performance, Accounts, Executive
collection, Users, Complaints & feedback.

## Run locally

1. Copy `.env.example` to `.env` and fill in your Supabase project URL and anon key.
2. `npm install`
3. `npm run dev`

## Checks

- `npm run typecheck` — TypeScript, strict
- `npm run lint` — ESLint
- `npm run build` — production build to `dist/`

## Database

Schema lives in Supabase migrations (`profiles`, `attendance_sessions` with row
level security). Apply them through the Supabase MCP `apply_migration` tool —
never edit the hosted database by hand.

## Legacy reference

The original Spring Boot backend and the old jQuery frontend are kept for
feature parity under `legacy/` (read-only reference material).
