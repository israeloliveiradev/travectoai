import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import './index.css';
import { AppRoutes } from './app/AppRoutes.js';
import { SessionProvider } from './app/session.js';
import { ThemedToaster } from './components/ui/ThemedToaster.js';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Elemento root não encontrado no documento.');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <SessionProvider>
        <AppRoutes />
        <ThemedToaster />
      </SessionProvider>
    </BrowserRouter>
  </React.StrictMode>
);
