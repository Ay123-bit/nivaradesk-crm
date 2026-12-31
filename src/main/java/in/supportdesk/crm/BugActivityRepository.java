package in.supportdesk.crm;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BugActivityRepository extends JpaRepository<BugActivity, Long> {
    List<BugActivity> findByBugIdOrderByCreatedAtDesc(Long bugId);
}
