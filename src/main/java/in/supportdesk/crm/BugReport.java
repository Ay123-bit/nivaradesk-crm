package in.supportdesk.crm;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "bug_reports")
public class BugReport {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false, length = 240) public String title;
    @Column(nullable = false, length = 3000) public String description;
    @Column(nullable = false) public String severity;
    @Column(length = 500) public String environment;
    @Column(length = 3000) public String reproductionSteps;
    @Column(length = 2000) public String expectedResult;
    @Column(length = 2000) public String actualResult;
    @Column(nullable = false) public String status;
    @Column(length = 100) public String assignee;
    @Column(length = 3000) public String fixSummary;
    @Column(length = 2000) public String verificationNotes;
    @Column(nullable = false) public LocalDateTime createdAt;
    public LocalDateTime fixedAt;
    public LocalDateTime verifiedAt;

    protected BugReport() {}
    public BugReport(String title, String description, String severity, String environment,
                     String reproductionSteps, String expectedResult, String actualResult) {
        this.title = title; this.description = description; this.severity = severity;
        this.environment = environment; this.reproductionSteps = reproductionSteps;
        this.expectedResult = expectedResult; this.actualResult = actualResult;
        this.status = "Open"; this.createdAt = LocalDateTime.now();
    }
}
