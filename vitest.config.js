import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: [],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'text-summary'],
      include: ['src/engine/**', 'src/services/**', 'src/utils/**'],
      exclude: ['node_modules', 'dist', '**/*.test.js', '**/*.test.jsx'],
      thresholds: {
        statements: 70,
        branches: 60,
        functions: 70,
        lines: 70,
      },
    },
  },
});
