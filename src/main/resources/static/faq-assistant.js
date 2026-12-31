"use strict";
const assistantElements = () => {
    const form = document.querySelector("#assistant-form");
    const question = document.querySelector("#assistant-question");
    const submit = document.querySelector("#assistant-submit");
    const answer = document.querySelector("#assistant-answer");
    const sources = document.querySelector("#assistant-sources");
    const state = document.querySelector("#assistant-state");
    return form && question && submit && answer && sources && state
        ? { form, question, submit, answer, sources, state }
        : null;
};
async function askKnowledgeBase(elements) {
    const question = elements.question.value.trim();
    if (!question)
        return;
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
        if (response.status === 401)
            throw new Error("Sign in to ask the support assistant.");
        if (!response.ok)
            throw new Error("The assistant could not answer right now. Try again shortly.");
        const result = await response.json();
        elements.answer.textContent = result.answer;
        elements.state.textContent = result.generated
            ? "AI answer grounded in these help articles"
            : "Knowledge base match · AI generation is not configured";
        result.sources.forEach((source) => {
            const item = document.createElement("li");
            item.textContent = source.question;
            elements.sources.append(item);
        });
    }
    catch (error) {
        elements.state.textContent = error instanceof Error ? error.message : "Assistant request failed.";
    }
    finally {
        elements.submit.disabled = false;
    }
}
const faqAssistant = assistantElements();
faqAssistant?.form.addEventListener("submit", (event) => {
    event.preventDefault();
    void askKnowledgeBase(faqAssistant);
});
