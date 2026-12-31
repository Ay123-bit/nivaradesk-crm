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
    public SupportController(TicketRepository tickets) { this.tickets = tickets; }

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
        return tickets.save(new Ticket(request.customer().trim(), request.email().trim(), request.subject().trim(),
            request.description() == null ? "" : request.description().trim(),
            request.category() == null ? "General" : request.category(),
            request.priority() == null ? "Normal" : request.priority()));
    }

    @PatchMapping("/tickets/{id}/status")
    public Ticket updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String next = body.get("status");
        if (!List.of("Open", "In progress", "Resolved").contains(next)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported status.");
        Ticket ticket = tickets.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        ticket.status = next;
        return tickets.save(ticket);
    }

    public record TicketRequest(String customer, String email, String subject, String description, String category, String priority) {}
}
