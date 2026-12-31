package in.supportdesk.crm;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class StarterData implements CommandLineRunner {
    private final FaqRepository faqs;
    public StarterData(FaqRepository faqs) { this.faqs = faqs; }

    @Override
    public void run(String... args) {
        if (faqs.count() == 0) {
            faqs.save(new FaqArticle("How do I reset my password?", "Choose Forgot password on the sign-in page and follow the secure link sent to your registered email.", 1));
            faqs.save(new FaqArticle("Where can I download an invoice?", "Open Billing → Payment history, select a transaction, then choose Download invoice.", 2));
            faqs.save(new FaqArticle("How do I change my account email?", "Go to Profile settings → Contact details and verify the new address from the confirmation email.", 3));
            faqs.save(new FaqArticle("When will my plan become active?", "Most payments activate right away. If it is still inactive after 10 minutes, share the payment reference with support.", 4));
        }
    }
}
