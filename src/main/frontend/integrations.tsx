import { createRoot } from 'react-dom/client';
import { createApp } from 'vue';
import { QueueInsights } from './QueueInsights';
import FaqSuggestions from './FaqSuggestions.vue';
import './integrations.css';

const reactTarget = document.querySelector<HTMLElement>('#react-queue-insights');
if (reactTarget) createRoot(reactTarget).render(<QueueInsights />);

const vueTarget = document.querySelector<HTMLElement>('#vue-faq-suggestions');
if (vueTarget) createApp(FaqSuggestions).mount(vueTarget);
