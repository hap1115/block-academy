import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/block-academy/',
  test: { environment: 'jsdom', exclude: ['tests/e2e/**', 'node_modules/**'] }
});
