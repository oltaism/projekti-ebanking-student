import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// Multi-page application: every HTML file below is a separate entry point.
// "/" -> landing page, "/mobile/" -> Mobile Banking, "/desktop/" -> Internet Banking.
export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    rollupOptions: {
      input: {
        landing: resolve(__dirname, 'index.html'),
        mobile: resolve(__dirname, 'mobile/index.html'),
        desktop: resolve(__dirname, 'desktop/index.html'),
      },
    },
  },
});
