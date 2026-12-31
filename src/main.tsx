import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { auth } from './lib/firebase';

// Never rewrite a persistent legacy dossier on startup. Only a reload of
// the same offline tab may resume its temporary working copy.
try {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (auth || navigation?.type !== 'reload') {
    sessionStorage.removeItem('retirement-session-data');
    sessionStorage.removeItem('retirement-backups');
  }
} catch {}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
