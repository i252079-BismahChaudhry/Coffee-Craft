import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite on port 5173; /api is proxied to Express on port 5000 (ADR-002 Amendment 3).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
