# API notes

The Spring Boot API runs on port 8080. Actuator health is exposed at `/actuator/health`; business routes use the `/api` prefix. Authentication and business APIs are introduced in subsequent phases.

Database changes belong in versioned Flyway migrations under `backend/src/main/resources/db/migration`. Never use Hibernate schema generation to update the database.
