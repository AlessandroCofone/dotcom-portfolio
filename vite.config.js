import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// PUBLIC_BASE: full address where the build is published, e.g.
//   https://USERNAME.github.io/REPO/
// The GitHub Action sets it automatically. With it, every asset/model URL is
// absolute, so the same build also runs when loaded from a Webflow page.
// Without it (local builds) paths are relative and work on any static host.
const base = process.env.PUBLIC_BASE || './';

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        // fixed names: the <script>/<link> tags pasted in Webflow never change
        entryFileNames: 'portfolio.js',
        chunkFileNames: 'chunks/[name].js',
        assetFileNames: (info) =>
          (info.names?.[0] || info.name || '').endsWith('.css') ? 'portfolio.css' : 'assets/[name][extname]',
      },
    },
  },
});
