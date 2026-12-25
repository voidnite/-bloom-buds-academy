import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],

  build: {
    // Do not remove the output directory before building — avoids Windows
    // file-lock errors when dist/images is open in Explorer. Vercel CI always
    // builds in a clean workspace so this has no effect in production.
    emptyOutDir: false,
  },

  // ─── Path aliases ────────────────────────────────────────────────────────────
  // Allows imports like: import Button from '@/components/ui/Button'
  // instead of:          import Button from '../../components/ui/Button'
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },

  server: {
    port: 5173,
    // Proxy API requests to the Django backend during development.
    // The React app calls /api/... and Vite forwards them to Django on 8000.
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
});
