import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // In dev the frontend runs on Vite; API (incl. the SSE stream) is proxied to the local server.
    proxy: { '/api': 'http://localhost:4000' },
  },
});
