import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// First, for the cascade layer order. Importing it through ygg.ts isn't enough: the bundler drops it there.
import '../../src/index.css';
import { App } from './App';
import './site.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
