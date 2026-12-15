import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes the built app work from any folder,
// for example https://<user>.github.io/React_individual/
export default defineConfig({
  plugins: [react()],
  base: './',
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    css: false,
  },
});
