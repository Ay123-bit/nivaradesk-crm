package in.supportdesk.crm;

import jakarta.persistence.*;

@Entity
@Table(name = "faq_articles")
public class FaqArticle {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false, length = 240) public String question;
    @Column(nullable = false, length = 3000) public String answer;
    @Column(nullable = false) public Integer sortOrder;

    protected FaqArticle() {}
    public FaqArticle(String question, String answer, Integer sortOrder) {
        this.question = question; this.answer = answer; this.sortOrder = sortOrder;
    }
}
