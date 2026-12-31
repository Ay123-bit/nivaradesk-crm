package in.supportdesk.crm;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.*;
import java.util.regex.Pattern;

@Service
public class FaqAssistantService {
    private static final Pattern WORDS = Pattern.compile("[^\\p{L}\\p{N}]+");
    private final FaqRepository faqs;
    private final String apiKey;
    private final RestClient client;

    public FaqAssistantService(FaqRepository faqs, @Value("${OPENAI_API_KEY:}") String apiKey) {
        this.faqs = faqs;
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.client = RestClient.builder().baseUrl("https://api.openai.com/v1").build();
    }

    public Answer answer(String question) {
        List<FaqArticle> retrieved = retrieve(question);
        if (retrieved.isEmpty()) return new Answer("I couldn't find a matching help article. Please create a support ticket so an agent can help.", List.of(), false);
        if (apiKey.isBlank()) return new Answer(retrieved.get(0).answer, citations(retrieved), false);

        String context = retrieved.stream().map(f -> "[FAQ " + f.id + "] " + f.question + "\n" + f.answer).reduce((a, b) -> a + "\n\n" + b).orElse("");
        Map<String, Object> request = Map.of(
            "model", "gpt-4o-mini",
            "temperature", 0.1,
            "messages", List.of(
                Map.of("role", "system", "content", "You are a contact-centre FAQ assistant. Answer only from the supplied FAQ context. If it does not contain the answer, say so and direct the customer to support. Do not invent policies. Be concise."),
                Map.of("role", "user", "content", "FAQ context:\n" + context + "\n\nCustomer question: " + question)
            )
        );
        try {
            @SuppressWarnings("unchecked") Map<String, Object> response = client.post().uri("/chat/completions")
                .contentType(MediaType.APPLICATION_JSON).headers(h -> h.setBearerAuth(apiKey)).body(request)
                .retrieve().body(Map.class);
            String generated = extractContent(response);
            return new Answer(generated, citations(retrieved), true);
        } catch (RestClientException ex) {
            throw new IllegalStateException("The FAQ assistant could not reach the configured AI provider.", ex);
        }
    }

    private List<FaqArticle> retrieve(String question) {
        Set<String> terms = terms(question);
        return faqs.findAllByOrderBySortOrderAscIdAsc().stream()
            .map(f -> Map.entry(f, score(f, question, terms)))
            .filter(entry -> entry.getValue() > 0)
            .sorted(Comparator.<Map.Entry<FaqArticle, Integer>>comparingInt(Map.Entry::getValue).reversed().thenComparingInt(e -> e.getKey().sortOrder))
            .limit(3).map(Map.Entry::getKey).toList();
    }

    private int score(FaqArticle faq, String question, Set<String> terms) {
        Set<String> questionWords = terms(faq.question);
        Set<String> bodyWords = terms(faq.answer);
        int score = 0;
        for (String term : terms) {
            if (questionWords.contains(term)) score += 3;
            else if (bodyWords.contains(term)) score++;
        }
        if (faq.question.toLowerCase(Locale.ROOT).contains(question.toLowerCase(Locale.ROOT))) score += 5;
        return score;
    }

    private Set<String> terms(String text) {
        Set<String> result = new HashSet<>();
        for (String word : WORDS.split(text.toLowerCase(Locale.ROOT))) if (word.length() > 2) result.add(word);
        return result;
    }

    private List<Citation> citations(List<FaqArticle> articles) {
        return articles.stream().map(f -> new Citation(f.id, f.question)).toList();
    }

    private String extractContent(Map<String, Object> response) {
        if (response == null || !(response.get("choices") instanceof List<?> choices) || choices.isEmpty()) throw new IllegalStateException("AI provider returned no answer.");
        Object message = ((Map<?, ?>) choices.get(0)).get("message");
        Object content = message instanceof Map<?, ?> map ? map.get("content") : null;
        if (!(content instanceof String text) || text.isBlank()) throw new IllegalStateException("AI provider returned an empty answer.");
        return text.trim();
    }

    public record Citation(Long id, String question) {}
    public record Answer(String answer, List<Citation> sources, boolean generated) {}
}
