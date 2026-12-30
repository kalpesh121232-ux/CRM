# Local development setup

Requirements: JDK 21, Maven 3.9+, Node.js 22, npm, and MySQL 8.

1. Create a MySQL database named `sargcrm` and a dedicated local user with privileges on that database.
2. Copy `.env.example` to `.env.local`; replace every placeholder and keep that file untracked. Export the variables from it in the shell that launches the backend.
3. Start the API with `cd backend && mvn spring-boot:run`. The API listens on port 8080 and Flyway applies migrations on startup.
4. In a separate shell, run `cd frontend && npm ci && npm run dev`.
5. Open `http://localhost:5173`. The API health check is at `http://localhost:8080/actuator/health`.

The root `npm run dev`, `npm run build`, `npm run lint`, and `npm run typecheck` commands forward to `frontend/`. The backend requires a reachable MySQL instance and does not fall back to an embedded database.
