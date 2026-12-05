import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Le design system est consommé en source TypeScript (package local lié via file:).
// On laisse Vite transpiler ses fichiers à la volée plutôt que de les pré-bundler,
// et on dédoublonne React pour éviter deux instances (hooks invalides).
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Mon Budget — Finances & Tâches',
        short_name: 'Mon Budget',
        description:
          'Suivez vos dépenses, budgets et prévisions, et gérez vos tâches. Saisie vocale incluse.',
        lang: 'fr',
        theme_color: '#6366f1',
        background_color: '#0b0b12',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      injectManifest: {
        // Précache de l'app shell uniquement ; l'API (cross-origin) n'est jamais mise en cache.
        // Les pages autonomes (galerie, démo) ne sont pas précachées : elles se rechargent
        // toujours depuis le réseau, ce qui évite de servir une version périmée.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        globIgnores: ['design.html', 'demo.html'],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  build: {
    rollupOptions: {
      // Pages séparées : galerie du design system (/design.html) et démo (/demo.html).
      input: {
        main: 'index.html',
        design: 'design.html',
        demo: 'demo.html',
      },
    },
  },
  optimizeDeps: {
    exclude: ['@dev-team/design-system'],
  },
  server: {
    port: 5173,
    fs: {
      // Autorise la lecture du design system, situé hors de apps/web.
      allow: ['../..'],
    },
  },
});
