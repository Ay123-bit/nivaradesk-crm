# SupportDesk CRM

A contact-centre CRM and FAQ portal inspired by the TechMatrix internship brief. The project puts the recommended Java, JavaScript, CSS, and PostgreSQL skills into a small, reviewable application.

## Features

- Contact-centre ticket intake with customer and priority fields
- Issue tracker with status, assignee, comments, result notes, and chronological activity history
- Search by issue, customer, or assignee, plus status filtering
- FAQ knowledge base with add, edit, and delete controls
- Bug-fix module with severity, environment, reproduction steps, expected/actual behavior, assignee, fix notes, verification, and activity history
- Spring Boot REST API backed by PostgreSQL
- Browser demo mode with local storage when the Java API is not running
- Responsive layout for desktop and mobile screens

## Run the full app with Docker

Requirements: Docker Desktop with Docker Compose.

From this folder, run:

```powershell
docker compose up --build
```

The build uses the official Maven + Java 17 image, and Compose starts PostgreSQL 17 with a persistent local volume. Open `http://localhost:8080`; Spring serves the frontend and API from the same origin. Stop it with `Ctrl+C`, then `docker compose down` (the database volume is kept).

The Compose password `supportdesk_dev_only` is for local development only. Change it before exposing the service to any network. Never use this demo setup for real customer records.

To use an existing local PostgreSQL server instead, set `DATABASE_URL`, `DATABASE_USERNAME`, and `DATABASE_PASSWORD`, then run `mvn spring-boot:run` with Java 17+ and Maven installed.

The API endpoints are:

- `GET /api/tickets`, `POST /api/tickets`
- `PATCH /api/tickets/{id}/status`, `PATCH /api/tickets/{id}/assignee`
- `GET /api/tickets/{id}/activities`, `POST /api/tickets/{id}/activities`
- `GET /api/faqs`, `POST /api/faqs`, `PUT /api/faqs/{id}`, `DELETE /api/faqs/{id}`
- `GET /api/bugs`, `POST /api/bugs`, `PATCH /api/bugs/{id}/assignee`, `PATCH /api/bugs/{id}/status`
- `POST /api/bugs/{id}/fix`, `POST /api/bugs/{id}/verify`, `GET /api/bugs/{id}/activities`, `POST /api/bugs/{id}/activities`

Each issue activity entry stores its type (`Created`, `Status`, `Assignment`, `Comment`, or `Result`), message, issue ID, and timestamp. Use a `Result` entry to document the outcome of completed work for an issue tracking system.

## Database shape

Spring Data JPA creates/updates the `tickets`, `ticket_activities`, `faq_articles`, `bug_reports`, and `bug_activities` tables on startup. A few starter FAQ articles and one verified example bug report are inserted when those tables are empty. Ticket records have customer, assignee, category, priority, status, and description fields; activity records keep issue logs; bug reports capture reproduction and fix verification; FAQ articles are stored in PostgreSQL and can be managed from the dashboard.

## Scope and access

The project includes issue result logging, FAQ management, and a bug-fix workflow. The bug tracker starts with a verified example for a real API validation bug: an omitted ticket status returned HTTP 500 instead of HTTP 400. It is still a portfolio starter: it has no sign-in or role-based access, so do not put real customer information in it. The public GitHub repository exposes its source and sample data to anyone.

See [docs/issue-results.md](docs/issue-results.md) for the recorded fix and local end-to-end verification results.

When the API is unavailable, the browser demo stores sample tickets, FAQ articles, and issue activity in local storage. Open `src/main/resources/static/index.html` directly to use that mode.
