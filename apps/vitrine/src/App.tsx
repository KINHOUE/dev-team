import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from '@dev-team/design-system';
import { soleyaTheme } from './theme';
import { scrollToAnchor } from './lib/scroll';
import { CatalogProvider } from './catalog/CatalogProvider';
import { HomePage } from './pages/HomePage';
import { AdminPage } from './pages/AdminPage';
import { MentionsLegalesPage } from './pages/MentionsLegalesPage';
import { ConfidentialitePage } from './pages/ConfidentialitePage';
import { CgvPage } from './pages/CgvPage';
import { WalkInPage } from './pages/WalkInPage';

/**
 * Remise en haut de page au changement de route ; scroll vers l'ancre si présente.
 * Intercepte aussi les liens internes `href="#..."` pour un défilement fiable
 * (fluide si possible, instantané sinon) et mettre à jour le hash de l'URL.
 */
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => scrollToAnchor(hash.slice(1)), 0);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor = (event.target as Element | null)?.closest?.('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute('href') ?? '';
      if (href.length < 2) return;
      const id = href.slice(1);
      if (!document.getElementById(decodeURIComponent(id))) return;

      event.preventDefault();
      // Laisse React fermer un éventuel menu mobile avant de mesurer la position.
      window.setTimeout(() => {
        scrollToAnchor(id);
        window.history.replaceState(null, '', `#${id}`);
      }, 0);
    };

    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}

export default function App() {
  return (
    <ThemeProvider theme={soleyaTheme}>
      <BrowserRouter>
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-accent focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-accent-contrast"
        >
          Aller au contenu
        </a>
        <ScrollManager />
        <CatalogProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/mentions-legales" element={<MentionsLegalesPage />} />
            <Route path="/confidentialite" element={<ConfidentialitePage />} />
            <Route path="/cgv" element={<CgvPage />} />
            <Route path="/walk-in" element={<WalkInPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CatalogProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
