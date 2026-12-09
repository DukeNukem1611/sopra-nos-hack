import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import App from './App';
import './styles.css';
import './unhooked.css';

// The GitHub Pages build routes after the # (Pages serves only real files, so /arcade/x would 404).
const Router = import.meta.env.MODE === 'pages' || import.meta.env.VITE_ROUTER === 'hash' ? HashRouter : BrowserRouter;

// Offline support and "install as an app", in production builds only (a cache would get in the way in development).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </Router>
  </React.StrictMode>,
);
