import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { redirectLegacyHash } from './legacyHash';
import { preloadFor } from './site/routes';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/700.css';
import '@fontsource/syne/700.css';
import '@fontsource/montserrat/600.css';
import './index.css';

// Old /#/route links (emails, payment returns, bookmarks) become real paths before anything renders.
redirectLegacyHash();

// Load the current public page's code first, so the prerendered HTML is replaced in one step, never by a blank screen.
preloadFor(window.location.pathname).then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
