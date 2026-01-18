// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom', // Ensure this is set
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
  },
});
