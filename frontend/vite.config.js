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
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },

  server: {
    port: 5173,
    // No /api proxy — the frontend talks exclusively to Supabase.
  },
});
