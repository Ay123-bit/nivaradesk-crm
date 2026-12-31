import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [react(), vue()],
  build: {
    outDir: 'src/main/resources/static/build',
    emptyOutDir: true,
    rollupOptions: {
      input: 'src/main/frontend/integrations.tsx',
      output: { entryFileNames: 'frameworks.js' },
    },
  },
});
