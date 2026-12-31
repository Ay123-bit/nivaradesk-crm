interface AssistantCitation {
  id: number;
  question: string;
}

interface Window {
  supportDeskApiFetch?: (input: string, init?: RequestInit) => Promise<Response>;
}

interface AssistantAnswer {
  answer: string;
  sources: AssistantCitation[];
  generated: boolean;
}

interface AssistantElements {
  form: HTMLFormElement;
  question: HTMLInputElement;
  submit: HTMLButtonElement;
  answer: HTMLElement;
  sources: HTMLElement;
  state: HTMLElement;
}

const assistantElements = (): AssistantElements | null => {
  const form = document.querySelector<HTMLFormElement>("#assistant-form");
  const question = document.querySelector<HTMLInputElement>("#assistant-question");
  const submit = document.querySelector<HTMLButtonElement>("#assistant-submit");
  const answer = document.querySelector<HTMLElement>("#assistant-answer");
  const sources = document.querySelector<HTMLElement>("#assistant-sources");
  const state = document.querySelector<HTMLElement>("#assistant-state");
  return form && question && submit && answer && sources && state
    ? { form, question, submit, answer, sources, state }
    : null;
};

async function askKnowledgeBase(elements: AssistantElements): Promise<void> {
  const question = elements.question.value.trim();
  if (!question) return;
  elements.submit.disabled = true;
  elements.state.textContent = "Searching the knowledge base…";
  elements.answer.textContent = "";
  elements.sources.replaceChildren();

  try {
    const request = window.supportDeskApiFetch ?? fetch;
    const response = await request("/api/assistant/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    if (response.status === 401) throw new Error("Sign in to ask the support assistant.");
    if (!response.ok) throw new Error("The assistant could not answer right now. Try again shortly.");
    const result: AssistantAnswer = await response.json();
    elements.answer.textContent = result.answer;
    elements.state.textContent = result.generated
      ? "AI answer grounded in these help articles"
      : "Knowledge base match · AI generation is not configured";
    result.sources.forEach((source) => {
      const item = document.createElement("li");
      item.textContent = source.question;
      elements.sources.append(item);
    });
  } catch (error) {
    elements.state.textContent = error instanceof Error ? error.message : "Assistant request failed.";
  } finally {
    elements.submit.disabled = false;
  }
}

const faqAssistant = assistantElements();
faqAssistant?.form.addEventListener("submit", (event: SubmitEvent) => {
  event.preventDefault();
  void askKnowledgeBase(faqAssistant);
});
