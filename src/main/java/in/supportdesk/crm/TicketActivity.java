package in.supportdesk.crm;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ticket_activities")
public class TicketActivity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false) public Long ticketId;
    @Column(nullable = false) public String kind;
    @Column(nullable = false, length = 3000) public String message;
    @Column(nullable = false) public LocalDateTime createdAt;

    protected TicketActivity() {}
    public TicketActivity(Long ticketId, String kind, String message) {
        this.ticketId = ticketId; this.kind = kind; this.message = message; this.createdAt = LocalDateTime.now();
    }
}
