import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  base: './', // so that the built page works in any folder
  test: { environment: 'jsdom', globals: true, setupFiles: 'src/test-setup.js' },
});
