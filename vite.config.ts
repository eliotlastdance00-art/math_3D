import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // three.js alone is about 900 kB. It loads lazily, after the page has its text.
  build: { chunkSizeWarningLimit: 1000 },
  test: { include: ['src/**/*.test.ts', 'tests/*.test.ts', 'worker/src/**/*.test.ts', 'worker/eval/*.test.ts'] },
});
