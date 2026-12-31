<script setup lang="ts">
import { onMounted, ref } from 'vue';

type FaqArticle = { id: number; question: string };
const suggestions = ref<FaqArticle[]>([]);
const status = ref('Loading suggestions…');

declare global {
  interface Window {
    supportDeskApiFetch?: (input: string, init?: RequestInit) => Promise<Response>;
  }
}

onMounted(async () => {
  try {
    const api = window.supportDeskApiFetch ?? fetch;
    const response = await api('/api/faqs');
    if (!response.ok) throw new Error();
    suggestions.value = (await response.json() as FaqArticle[]).slice(0, 3);
    status.value = suggestions.value.length ? 'Try asking about:' : 'Add FAQs to show question suggestions.';
  } catch {
    status.value = 'Sign in to load FAQ suggestions.';
  }
});

function ask(question: string) {
  const input = document.querySelector<HTMLInputElement>('#assistant-question');
  const form = document.querySelector<HTMLFormElement>('#assistant-form');
  if (!input || !form) return;
  input.value = question;
  form.requestSubmit();
}
</script>

<template>
  <section class="vue-suggestions" aria-label="Suggested FAQ questions">
    <div class="vue-suggestions-heading"><span>Vue FAQ shortcuts</span><span class="framework-badge">Vue</span></div>
    <p class="framework-status" aria-live="polite">{{ status }}</p>
    <div class="vue-suggestion-list">
      <button v-for="item in suggestions" :key="item.id" type="button" @click="ask(item.question)">
        {{ item.question }}
      </button>
    </div>
  </section>
</template>
