import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Le design system est consommé en source TypeScript (package local lié via file:).
// On laisse Vite transpiler ses fichiers à la volée plutôt que de les pré-bundler,
// et on dédoublonne React pour éviter deux instances (hooks invalides).
export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    exclude: ['@dev-team/design-system'],
  },
  server: {
    port: 5174,
    fs: {
      // Autorise la lecture du design system, situé hors de apps/vitrine.
      allow: ['../..'],
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
