import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Relative base so the build can be served from any path (GitHub Pages, Vercel, a sub-folder).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { target: 'es2022', cssMinify: true },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
