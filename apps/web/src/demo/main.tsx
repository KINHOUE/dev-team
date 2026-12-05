import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../design-system/src/styles.css';
import '../index.css';
import DemoApp from './DemoApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DemoApp />
  </StrictMode>,
);
