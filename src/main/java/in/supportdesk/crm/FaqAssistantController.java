package in.supportdesk.crm;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/assistant")
public class FaqAssistantController {
    private final FaqAssistantService assistant;
    public FaqAssistantController(FaqAssistantService assistant) { this.assistant = assistant; }

    @PostMapping("/ask")
    public FaqAssistantService.Answer ask(@Valid @RequestBody QuestionRequest request) {
        return assistant.answer(request.question().trim());
    }

    public record QuestionRequest(@NotBlank @Size(max = 500) String question) {}
}
