package in.supportdesk.crm;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin
public class SupportController {
    private final TicketRepository tickets;
    private final TicketActivityRepository activities;
    private final FaqRepository faqs;
    public SupportController(TicketRepository tickets, TicketActivityRepository activities, FaqRepository faqs) {
        this.tickets = tickets; this.activities = activities; this.faqs = faqs;
    }

    @GetMapping("/tickets")
    public List<Ticket> listTickets(@RequestParam(required = false) String q, @RequestParam(required = false) String status) {
        return tickets.findAll().stream()
            .filter(t -> q == null || q.isBlank() || (t.subject + " " + t.customer + " " + t.email).toLowerCase().contains(q.toLowerCase()))
            .filter(t -> status == null || status.equalsIgnoreCase("All") || t.status.equalsIgnoreCase(status))
            .sorted((a, b) -> b.createdAt.compareTo(a.createdAt)).toList();
    }

    @PostMapping("/tickets")
    @ResponseStatus(HttpStatus.CREATED)
    public Ticket createTicket(@RequestBody TicketRequest request) {
        if (request.customer() == null || request.customer().isBlank() || request.email() == null || !request.email().contains("@") || request.subject() == null || request.subject().isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Customer, valid email, and subject are required.");
        Ticket ticket = tickets.save(new Ticket(request.customer().trim(), request.email().trim(), request.subject().trim(),
            request.description() == null ? "" : request.description().trim(),
            request.category() == null ? "General" : request.category(),
            request.priority() == null ? "Normal" : request.priority()));
        activities.save(new TicketActivity(ticket.id, "Created", "Issue created with status Open"));
        return ticket;
    }

    @PatchMapping("/tickets/{id}/status")
    public Ticket updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String next = body.get("status");
        if (next == null || !List.of("Open", "In progress", "Resolved").contains(next)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Status must be Open, In progress, or Resolved.");
        Ticket ticket = tickets.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        ticket.status = next;
        Ticket saved = tickets.save(ticket);
        activities.save(new TicketActivity(id, "Status", "Status changed to " + next));
        return saved;
    }

    @PatchMapping("/tickets/{id}/assignee")
    public Ticket assignTicket(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Ticket ticket = tickets.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        String assignee = body.getOrDefault("assignee", "").trim();
        if (assignee.length() > 100) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Assignee name is too long.");
        ticket.assignee = assignee.isBlank() ? null : assignee;
        Ticket saved = tickets.save(ticket);
        activities.save(new TicketActivity(id, "Assignment", assignee.isBlank() ? "Ticket unassigned" : "Assigned to " + assignee));
        return saved;
    }

    @GetMapping("/tickets/{id}/activities")
    public List<TicketActivity> listActivities(@PathVariable Long id) {
        if (!tickets.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return activities.findByTicketIdOrderByCreatedAtDesc(id);
    }

    @PostMapping("/tickets/{id}/activities")
    @ResponseStatus(HttpStatus.CREATED)
    public TicketActivity addActivity(@PathVariable Long id, @RequestBody ActivityRequest request) {
        if (!tickets.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        if (request.message() == null || request.message().isBlank() || request.message().length() > 3000)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Add a message up to 3000 characters.");
        String kind = "Result".equals(request.kind()) ? "Result" : "Comment";
        return activities.save(new TicketActivity(id, kind, request.message().trim()));
    }

    @GetMapping("/faqs")
    public List<FaqArticle> listFaqs() { return faqs.findAllByOrderBySortOrderAscIdAsc(); }

    @PostMapping("/faqs")
    @ResponseStatus(HttpStatus.CREATED)
    public FaqArticle createFaq(@RequestBody FaqRequest request) {
        validateFaq(request);
        return faqs.save(new FaqArticle(request.question().trim(), request.answer().trim(), request.sortOrder() == null ? 0 : request.sortOrder()));
    }

    @PutMapping("/faqs/{id}")
    public FaqArticle updateFaq(@PathVariable Long id, @RequestBody FaqRequest request) {
        validateFaq(request);
        FaqArticle faq = faqs.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        faq.question = request.question().trim(); faq.answer = request.answer().trim(); faq.sortOrder = request.sortOrder() == null ? faq.sortOrder : request.sortOrder();
        return faqs.save(faq);
    }

    @DeleteMapping("/faqs/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteFaq(@PathVariable Long id) {
        if (!faqs.existsById(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        faqs.deleteById(id);
    }

    private void validateFaq(FaqRequest request) {
        if (request.question() == null || request.question().isBlank() || request.answer() == null || request.answer().isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "FAQ question and answer are required.");
        if (request.question().length() > 240 || request.answer().length() > 3000)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "FAQ question or answer is too long.");
    }

    public record TicketRequest(String customer, String email, String subject, String description, String category, String priority) {}
    public record ActivityRequest(String kind, String message) {}
    public record FaqRequest(String question, String answer, Integer sortOrder) {}
}
