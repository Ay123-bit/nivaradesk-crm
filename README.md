# NivaraDesk CRM

A contact-centre CRM and FAQ portal inspired by the TechMatrix internship brief. It uses Java with Spring Boot and Thymeleaf, PostgreSQL, HTML/CSS, JavaScript, TypeScript, React, and Vue.

## Features

- Contact-centre ticket intake with customer and priority fields
- Customer directory with deduplicated email profiles, company/contact details, lifecycle status, and internal notes
- Issue tracker with status, assignee, comments, result notes, and chronological activity history
- Search by issue, customer, or assignee, plus status filtering
- FAQ knowledge base with add, edit, and delete controls
- TypeScript FAQ assistant using retrieval-augmented generation: it retrieves up to three matching FAQ records, includes those sources in the response, and can generate a concise grounded answer through Gemini when configured
- React agent queue pulse summarizing active and high-priority tickets from the CRM API
- Vue FAQ shortcuts that load approved articles and send selected questions to the RAG assistant
- Thymeleaf server-rendered application shell with the NivaraDesk brand supplied by Spring MVC
- Bug-fix module with severity, environment, reproduction steps, expected/actual behavior, assignee, fix notes, verification, and activity history
- Spring Boot REST API backed by PostgreSQL
- Customer profiles deduplicated by case-insensitive email and linked to tickets
- Production profile protects API endpoints with HTTP Basic authentication, BCrypt password encoding, and an `AGENT` role
- Browser demo mode with local storage when the Java API is not running
- Responsive layout for desktop and mobile screens

GitHub's Languages bar counts source file languages. This repository has Java, HTML (including Thymeleaf templates), CSS, JavaScript, TypeScript (including React TSX), Vue, and SQL migration source for PostgreSQL. Spring Boot, PostgreSQL, React, and Thymeleaf are represented by their source languages rather than separate language-bar entries.

## Run the full app with Docker

Requirements: Docker Desktop with Docker Compose.

First create your local key file from the blank template. Keep `gemini.env` private; it is ignored by Git.

```powershell
Copy-Item gemini.env.example gemini.env
```

To enable AI answers, add your key to `gemini.env` as `GEMINI_API_KEY=...`. Then, from this folder, run:

```powershell
docker compose up --build
```

The build uses Node to compile the TypeScript, React, and Vue frontend bundle, then the official Maven + Java 17 image. Compose starts PostgreSQL 17 with a persistent local volume. Flyway applies versioned PostgreSQL schema migrations; Hibernate validates the resulting schema. Thymeleaf serves the app shell and Spring serves the API from the same origin. Open `http://localhost:8080`. Stop it with `Ctrl+C`, then `docker compose down` (the database volume is kept).

The Compose password `supportdesk_dev_only` is for local development only. Change it before exposing the service to any network. Never use this demo setup for real customer records.

Compose selects the `dev` Spring profile and leaves API authentication open for local development. Outside that profile, set `APP_USERNAME` and an `APP_PASSWORD` of at least 12 characters; API routes then require HTTP Basic authentication. Put the app behind HTTPS before using credentials outside localhost.

To enable generated RAG answers, add your Google AI Studio key to `gemini.env` as `GEMINI_API_KEY=...`. Docker Compose passes this local-only file to the app; `.gitignore` excludes it from Git. The assistant sends the customer question and top matching FAQ entries to Gemini (`gemini-3.8-flash`) using Google's `generateContent` API. Without the key, it returns the best matching FAQ answer and its source, so local retrieval remains usable. Never commit or share the key.

To use an existing local PostgreSQL server instead, set `DATABASE_URL`, `DATABASE_USERNAME`, and `DATABASE_PASSWORD`, then run `mvn spring-boot:run` with Java 17+ and Maven installed.

The API endpoints are:

- `GET /api/tickets`, `POST /api/tickets`
- `PATCH /api/tickets/{id}/status`, `PATCH /api/tickets/{id}/assignee`
- `GET /api/tickets/{id}/activities`, `POST /api/tickets/{id}/activities`
- `GET /api/faqs`, `POST /api/faqs`, `PUT /api/faqs/{id}`, `DELETE /api/faqs/{id}`
- `GET /api/bugs`, `POST /api/bugs`, `PATCH /api/bugs/{id}/assignee`, `PATCH /api/bugs/{id}/status`
- `POST /api/bugs/{id}/fix`, `POST /api/bugs/{id}/verify`, `GET /api/bugs/{id}/activities`, `POST /api/bugs/{id}/activities`
- `GET /api/customers?q=...`, `GET /api/customers/{id}`, `PUT /api/customers/{id}`
- `POST /api/assistant/ask` with `{ "question": "..." }` returns an answer, FAQ citations, and whether the answer was generated

Each issue activity entry stores its type (`Created`, `Status`, `Assignment`, `Comment`, or `Result`), message, issue ID, and timestamp. Use a `Result` entry to document the outcome of completed work for an issue tracking system.

## Database shape

Spring Data JPA creates/updates the `customers`, `tickets`, `ticket_activities`, `faq_articles`, `bug_reports`, and `bug_activities` tables on startup. Tickets resolve customers by case-insensitive email, so repeated contacts share one profile. Existing ticket rows are linked to customer profiles on startup. Customer profiles hold company/contact details, lifecycle status, and internal notes. Starter FAQ articles and one verified example bug report are inserted when those tables are empty.

## Scope and access

The project includes issue result logging, FAQ management, a bug-fix workflow, and source-grounded FAQ assistance. The bug tracker starts with a verified example for a real API validation bug: an omitted ticket status returned HTTP 500 instead of HTTP 400. This is a portfolio starter and is not a substitute for a production security review. The public GitHub repository exposes its source and sample data to anyone.

See [docs/issue-results.md](docs/issue-results.md) for the recorded fix and local end-to-end verification results.

When the API is unavailable, the browser demo stores sample tickets, FAQ articles, and issue activity in local storage. Open `src/main/resources/static/index.html` directly to use that mode.
