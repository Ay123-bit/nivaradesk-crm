package in.supportdesk.crm;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FaqRepository extends JpaRepository<FaqArticle, Long> {
    List<FaqArticle> findAllByOrderBySortOrderAscIdAsc();
}
