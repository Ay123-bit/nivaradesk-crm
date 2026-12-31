package in.supportdesk.crm;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "bug_activities")
public class BugActivity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false) public Long bugId;
    @Column(nullable = false) public String kind;
    @Column(nullable = false, length = 3000) public String message;
    @Column(nullable = false) public LocalDateTime createdAt;

    protected BugActivity() {}
    public BugActivity(Long bugId, String kind, String message) {
        this.bugId = bugId; this.kind = kind; this.message = message; this.createdAt = LocalDateTime.now();
    }
}
