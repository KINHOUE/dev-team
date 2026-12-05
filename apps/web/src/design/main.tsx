import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../design-system/src/styles.css';
import '../index.css';
import Gallery from './Gallery';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Gallery />
  </StrictMode>,
);
