import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Fallback CSS du design system (variables --ds-*). Import en chemin relatif car
// le package n'expose pas de sous-chemin `styles.css` dans son champ `exports`.
import '../design-system/src/styles.css';
import './index.css';
import App from './App';
import { soleya } from './theme';

// Expose les variables du thème Soleya à la racine du document (html/body),
// pour que le fond de page et les styles hors du conteneur React soient cohérents.
for (const [name, value] of Object.entries(soleya.cssVars)) {
  document.documentElement.style.setProperty(name, value);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
