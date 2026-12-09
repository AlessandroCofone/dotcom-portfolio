import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/press-start-2p/400.css';
import '@fontsource/vt323/400.css';
import { palette } from './config.js';
import './styles/global.css';
import './styles/console.css';
import './styles/screens.css';
import App from './App.jsx';

// Expose the palette from config.js to CSS as --c0 … --c3
palette.forEach((c, i) => document.documentElement.style.setProperty(`--c${i}`, c));

// On its own site the page provides <div id="root">. Loaded inside another site
// (e.g. a Webflow page) the portfolio creates it and covers the page.
let mount = document.getElementById('root');
if (!mount) {
  mount = document.createElement('div');
  mount.id = 'root';
  mount.className = 'is-embedded';
  document.body.appendChild(mount);
}

createRoot(mount).render(
  <StrictMode>
    <App />
  </StrictMode>
);
