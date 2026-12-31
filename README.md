# SupportDesk CRM

A contact-centre CRM and FAQ portal inspired by the TechMatrix internship brief. The project puts the recommended Java, JavaScript, CSS, and PostgreSQL skills into a small, reviewable application.

## Features

- Ticket dashboard with open, in-progress, resolved, and total counts
- Search by ticket subject or customer, plus status filtering
- Create tickets and update their status
- Expandable FAQ answers
- Spring Boot REST API backed by PostgreSQL
- Browser demo mode with local storage when the Java API is not running
- Responsive layout for desktop and mobile screens

## Run the browser demo

Open `src/main/resources/static/index.html` in a browser. The demo stores tickets in that browser's local storage.

## Run with Java and PostgreSQL

Requirements: Java 17+, Maven, and PostgreSQL.

1. Create a PostgreSQL database named `supportdesk`.
2. From this folder, start the application:

   ```powershell
   $env:DATABASE_URL = 'jdbc:postgresql://localhost:5432/supportdesk'
   $env:DATABASE_USERNAME = 'postgres'
   $env:DATABASE_PASSWORD = 'your-local-password'
   mvn spring-boot:run
   ```

3. Open `http://localhost:8080`. Spring serves the frontend and API from the same origin.

The API endpoints are `GET /api/tickets`, `POST /api/tickets`, and `PATCH /api/tickets/{id}/status`.

## Database shape

Spring Data JPA creates/updates the `tickets` table on startup. Its fields are `id`, `customer`, `email`, `subject`, `description`, `category`, `priority`, `status`, and `created_at` (mapped from `createdAt`).

## Next improvements

- Add ticket detail view, comments, and issue tracking history
- Add agent sign-in and role-based access
- Add pagination and database-level search
- Add automated service and controller tests

This is a starter project. Demo tickets are sample data; the app does not include real customer records.
