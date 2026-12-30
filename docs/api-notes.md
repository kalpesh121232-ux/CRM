# API notes

The Spring Boot API runs on port 8080. Actuator health is exposed at `/actuator/health`; business routes use the `/api` prefix.

## Authentication and users

| Method | Route | Access |
|---|---|---|
| POST | `/api/setup` | Public, one time; requires `SETUP_TOKEN` in the body |
| POST | `/api/auth/login` | Public; accepts username or email and password |
| POST | `/api/auth/refresh` | Public; rotates the HttpOnly refresh-token cookie |
| POST | `/api/auth/logout` | Revokes the refresh cookie, if present |
| GET | `/api/auth/me` | Authenticated |
| POST | `/api/auth/password` | Authenticated; invalidates all existing sessions |
| GET | `/api/users?search=...` | Admin or HR |
| POST | `/api/users` | Admin only; created account must change its temporary password |
| PUT | `/api/users/{id}` | Admin only; role changes and deactivation revoke sessions |
| POST | `/api/users/{id}/reset-password` | Admin only; returns a one-time temporary password |

Access tokens are short-lived JWTs sent as Bearer tokens. Refresh tokens are random, stored only as SHA-256 hashes, rotated on refresh, and delivered in an HttpOnly SameSite=Lax cookie. Authentication errors do not disclose whether a username exists. Login attempts are throttled per identifier and IP address. API role checks are enforced on the server; frontend route guards are only a navigation aid.

Database changes belong in versioned Flyway migrations under `backend/src/main/resources/db/migration`. Never use Hibernate schema generation to update the database.
