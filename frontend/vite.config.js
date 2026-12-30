import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import sitemapPlugin from './vite-plugin-sitemap.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Runs after every production build to generate a fresh dist/sitemap.xml
    // that includes all currently published blog articles fetched from Supabase.
    // Falls back to static-only URLs if Supabase credentials are unavailable.
    sitemapPlugin(),
  ],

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
