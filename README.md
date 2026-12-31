# SupportDesk CRM

A contact-centre CRM and FAQ portal inspired by the TechMatrix internship brief. The project puts the recommended Java, JavaScript, CSS, and PostgreSQL skills into a small, reviewable application.

## Features

- Contact-centre ticket intake with customer and priority fields
- Issue tracker with status, assignee, comments, result notes, and chronological activity history
- Search by issue, customer, or assignee, plus status filtering
- FAQ knowledge base with add, edit, and delete controls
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

Each issue activity entry stores its type (`Created`, `Status`, `Assignment`, `Comment`, or `Result`), message, issue ID, and timestamp. Use a `Result` entry to document the outcome of completed work for an issue tracking system.

## Database shape

Spring Data JPA creates/updates the `tickets`, `ticket_activities`, and `faq_articles` tables on startup. A few starter FAQ articles are inserted when the FAQ table is empty. Ticket records have customer, assignee, category, priority, status, and description fields; activity records keep the issue log; FAQ articles are stored in PostgreSQL and can be managed from the dashboard.

## Scope and access

The project now includes the issue result log and FAQ management flows described in the internship brief. It is still a portfolio starter: it has no sign-in or role-based access, so do not put real customer information in it. The public GitHub repository exposes its source and sample data to anyone.

When the API is unavailable, the browser demo stores sample tickets, FAQ articles, and issue activity in local storage. Open `src/main/resources/static/index.html` directly to use that mode.
