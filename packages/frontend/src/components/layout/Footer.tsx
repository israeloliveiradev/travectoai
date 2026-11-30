import React from 'react';
import { TravectoLogo } from '../common/TravectoLogo.js';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-surface-container-low py-space-xl">
      <div className="w-full px-gutter max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-space-base">
        <div className="flex items-center gap-space-sm">
          <TravectoLogo className="h-6 w-6 opacity-90" size={24} />
          <span className="font-headline-sm text-headline-sm text-on-surface-variant">Travecto Transit Mobility</span>
        </div>
        <p className="font-body-sm text-body-sm text-on-surface-variant text-center">
          © 2025 Travecto Technologies. Orquestração inteligente de viagens urbanas e multimodais.
        </p>
        <div className="flex items-center gap-space-base font-body-sm text-body-sm text-on-surface-variant">
          <span className="flex items-center gap-space-xxs">
            <span className="material-symbols-outlined text-sm text-secondary">check_circle</span> Sistemas operacionais
          </span>
        </div>
      </div>
    </footer>
  );
};
