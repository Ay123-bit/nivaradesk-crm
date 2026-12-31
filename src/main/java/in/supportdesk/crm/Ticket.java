package in.supportdesk.crm;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "tickets")
public class Ticket {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    public Long customerId;
    @Column(nullable = false) public String customer;
    @Column(nullable = false) public String email;
    @Column(nullable = false) public String subject;
    @Column(nullable = false, length = 3000) public String description;
    @Column(nullable = false) public String category;
    @Column(nullable = false) public String priority;
    @Column(nullable = false) public String status;
    public String assignee;
    @Column(nullable = false) public LocalDateTime createdAt;

    protected Ticket() {}
    public Ticket(Long customerId, String customer, String email, String subject, String description, String category, String priority) {
        this.customerId = customerId;
        this.customer = customer; this.email = email; this.subject = subject; this.description = description;
        this.category = category; this.priority = priority; this.status = "Open"; this.createdAt = LocalDateTime.now();
    }
}
