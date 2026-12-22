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
      // Les icônes du manifest sont déjà couvertes par globPatterns (png) :
      // ne pas les réinjecter une seconde fois dans le précache.
      includeManifestIcons: false,
      manifest: {
        name: 'Mon Budget — Finances & Tâches',
        short_name: 'Mon Budget',
        description:
          'Vos dépenses, vos budgets, vos tâches — au même endroit. Saisie vocale incluse.',
        lang: 'fr',
        // Tokens du thème dark du design system : accent #4f46e5, background #09090b.
        theme_color: '#4f46e5',
        background_color: '#09090b',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        // Icônes livrées par Média (BM-20261222-todo-01), copiées dans public/ par
        // scripts/sync-media-assets.mjs. Les versions « any » ont des coins arrondis
        // transparents ; la maskable est un fond plein opaque (motif en zone sûre).
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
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
        // Le visuel de partage (og-image.png, 116 Ko) n'est utile qu'aux crawlers : hors précache.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        globIgnores: ['design.html', 'og-image.png'],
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
      // Page séparée : galerie du design system (/design.html).
      input: {
        main: 'index.html',
        design: 'design.html',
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
