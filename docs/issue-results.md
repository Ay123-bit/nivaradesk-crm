# Issue tracking results

This report records work completed in the SupportDesk CRM portfolio project. The entries below were verified against the local Docker Compose app and PostgreSQL database.

## BUG-1 — Missing ticket status returned HTTP 500

- **Severity:** Medium
- **Environment:** Java 17, Spring Boot REST API, PostgreSQL 17
- **Reproduction:** Send `PATCH /api/tickets/{id}/status` with an empty JSON object (`{}`).
- **Expected:** HTTP 400 with a clear validation message.
- **Observed before fix:** HTTP 500 Internal Server Error.
- **Fix:** Validate that `status` is present before checking whether it is a supported value.
- **Result:** Missing and unsupported values return HTTP 400; valid status updates still work.
- **Verification:** Confirmed with an end-to-end request against the running app.
- **Status:** Verified.

## CRM-1 — Ticket issue lifecycle

- **Work:** Create a customer issue, assign it, update its status, add a comment and a result note, and search/filter for it.
- **Result:** The issue and activity history persisted in PostgreSQL and appeared in the dashboard.
- **Verification:** End-to-end API flow passed.

## FAQ-1 — FAQ management

- **Work:** List seeded FAQs, create an article, update it, and delete it.
- **Result:** Each change persisted in PostgreSQL and the deleted article no longer appeared in the list.
- **Verification:** End-to-end API flow passed.

## Git record

The code was committed and pushed to the public repository [Ay123-bit/nivaradesk-crm](https://github.com/Ay123-bit/nivaradesk-crm). The bug-fix module and the status validation fix are in commit `5f44251` (`Add bug fix tracking and fix status validation`).

## Submission boundary

These results are recorded in this project's issue tracker and report. They have **not** been submitted to TechMatrix's internal IssueTrackingSystem because no access to that system was provided. The report is ready to copy into the company's issue tracker when authorized access is available.
