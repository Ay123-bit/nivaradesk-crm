package in.supportdesk.crm;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class StarterData implements CommandLineRunner {
    private final FaqRepository faqs;
    private final BugReportRepository bugs;
    private final BugActivityRepository bugActivities;
    private final TicketRepository tickets;
    private final CustomerRepository customers;
    public StarterData(FaqRepository faqs, BugReportRepository bugs, BugActivityRepository bugActivities, TicketRepository tickets, CustomerRepository customers) {
        this.faqs = faqs; this.bugs = bugs; this.bugActivities = bugActivities; this.tickets = tickets; this.customers = customers;
    }

    @Override
    public void run(String... args) {
        for (Ticket ticket : tickets.findAll()) {
            if (ticket.customerId == null) {
                Customer customer = customers.findByEmailIgnoreCase(ticket.email).orElseGet(() -> customers.save(new Customer(ticket.customer, ticket.email.toLowerCase(), null, null)));
                ticket.customerId = customer.id;
                tickets.save(ticket);
            }
        }
        if (faqs.count() == 0) {
            faqs.save(new FaqArticle("How do I reset my password?", "Choose Forgot password on the sign-in page and follow the secure link sent to your registered email.", 1));
            faqs.save(new FaqArticle("Where can I download an invoice?", "Open Billing → Payment history, select a transaction, then choose Download invoice.", 2));
            faqs.save(new FaqArticle("How do I change my account email?", "Go to Profile settings → Contact details and verify the new address from the confirmation email.", 3));
            faqs.save(new FaqArticle("When will my plan become active?", "Most payments activate right away. If it is still inactive after 10 minutes, share the payment reference with support.", 4));
        }
        if (bugs.count() == 0) {
            BugReport bug = bugs.save(new BugReport("Missing ticket status returned HTTP 500", "A status update without a status value caused an internal server error instead of a validation response.", "Medium", "Spring Boot REST API", "PATCH /api/tickets/{id}/status with an empty JSON object: {}", "HTTP 400 with a clear validation message", "HTTP 500 Internal Server Error"));
            bug.status = "Verified";
            bug.assignee = "Ayush Kumar";
            bug.fixSummary = "Check for a missing status before checking the supported status values.";
            bug.verificationNotes = "Missing or unsupported status now returns HTTP 400; valid status changes still succeed.";
            bug.fixedAt = bug.createdAt;
            bug.verifiedAt = bug.createdAt;
            bugs.save(bug);
            bugActivities.save(new BugActivity(bug.id, "Reported", "Bug report created with reproduction steps and expected/actual results."));
            bugActivities.save(new BugActivity(bug.id, "Fix", bug.fixSummary));
            bugActivities.save(new BugActivity(bug.id, "Verified", bug.verificationNotes));
        }
    }
}
