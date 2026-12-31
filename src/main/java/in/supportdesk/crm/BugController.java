package in.supportdesk.crm;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bugs")
public class BugController {
    private final BugReportRepository bugs;
    private final BugActivityRepository activities;
    public BugController(BugReportRepository bugs, BugActivityRepository activities) { this.bugs = bugs; this.activities = activities; }

    @GetMapping
    public List<BugReport> list(@RequestParam(required = false) String q, @RequestParam(required = false) String status) {
        return bugs.findAll().stream()
            .filter(b -> q == null || q.isBlank() || (b.title + " " + b.description + " " + (b.assignee == null ? "" : b.assignee)).toLowerCase().contains(q.toLowerCase()))
            .filter(b -> status == null || status.equalsIgnoreCase("All") || b.status.equalsIgnoreCase(status))
            .sorted((a, b) -> b.createdAt.compareTo(a.createdAt)).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BugReport create(@RequestBody BugRequest request) {
        if (request.title() == null || request.title().isBlank() || request.description() == null || request.description().isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Bug title and description are required.");
        String severity = request.severity() == null ? "Medium" : request.severity();
        if (!List.of("Critical", "High", "Medium", "Low").contains(severity))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported severity.");
        BugReport bug = bugs.save(new BugReport(request.title().trim(), request.description().trim(), severity,
            request.environment(), request.reproductionSteps(), request.expectedResult(), request.actualResult()));
        log(bug.id, "Reported", "Bug report created");
        return bug;
    }

    @PatchMapping("/{id}/assignee")
    public BugReport assign(@PathVariable Long id, @RequestBody Map<String, String> body) {
        BugReport bug = find(id); String assignee = body.getOrDefault("assignee", "").trim();
        if (assignee.length() > 100) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Assignee name is too long.");
        bug.assignee = assignee.isBlank() ? null : assignee;
        bugs.save(bug); log(id, "Assignment", assignee.isBlank() ? "Bug unassigned" : "Assigned to " + assignee); return bug;
    }

    @PatchMapping("/{id}/status")
    public BugReport status(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String next = body.get("status");
        if (next == null || !List.of("Open", "In progress").contains(next))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use the fix or verify action to move a bug forward.");
        BugReport bug = find(id); bug.status = next; bugs.save(bug); log(id, "Status", "Status changed to " + next); return bug;
    }

    @PostMapping("/{id}/fix")
    public BugReport fix(@PathVariable Long id, @RequestBody FixRequest request) {
        if (request.fixSummary() == null || request.fixSummary().isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A fix summary is required.");
        if (request.fixSummary().length() > 3000 || (request.verificationNotes() != null && request.verificationNotes().length() > 2000))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Fix details are too long.");
        BugReport bug = find(id); bug.fixSummary = request.fixSummary().trim(); bug.verificationNotes = request.verificationNotes();
        bug.status = "Fixed"; bug.fixedAt = LocalDateTime.now(); bugs.save(bug);
        log(id, "Fix", bug.fixSummary + (request.verificationNotes() == null || request.verificationNotes().isBlank() ? "" : " — Verification: " + request.verificationNotes().trim()));
        return bug;
    }

    @PostMapping("/{id}/verify")
    public BugReport verify(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String notes = body.get("notes");
        if (notes == null || notes.isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Verification notes are required.");
        BugReport bug = find(id);
        if (!"Fixed".equals(bug.status)) throw new ResponseStatusException(HttpStatus.CONFLICT, "Apply a fix before verifying this bug.");
        bug.status = "Verified"; bug.verificationNotes = notes.trim(); bug.verifiedAt = LocalDateTime.now(); bugs.save(bug);
        log(id, "Verified", bug.verificationNotes); return bug;
    }

    @GetMapping("/{id}/activities")
    public List<BugActivity> history(@PathVariable Long id) { find(id); return activities.findByBugIdOrderByCreatedAtDesc(id); }

    @PostMapping("/{id}/activities")
    @ResponseStatus(HttpStatus.CREATED)
    public BugActivity comment(@PathVariable Long id, @RequestBody Map<String, String> body) {
        find(id); String message = body.get("message");
        if (message == null || message.isBlank() || message.length() > 3000) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Add a comment up to 3000 characters.");
        return log(id, "Comment", message.trim());
    }

    private BugReport find(Long id) { return bugs.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND)); }
    private BugActivity log(Long id, String kind, String message) { return activities.save(new BugActivity(id, kind, message)); }
    public record BugRequest(String title, String description, String severity, String environment, String reproductionSteps, String expectedResult, String actualResult) {}
    public record FixRequest(String fixSummary, String verificationNotes) {}
}
