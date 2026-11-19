import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-surface-container-low py-space-xl">
      <div className="w-full px-gutter max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-space-base">
        <div className="flex items-center gap-space-sm">
          <img
            alt="Travecto Logo"
            className="h-6 w-auto object-contain opacity-80"
            src="https://lh3.googleusercontent.com/aida/ALJJyrCGTLOodCeh1BybTeAYb1nwGPCKnWavgzwLucKMh91XxnFP6SMDpwUkDK_tzCgQ8hhFNFh_b6OY6oT8Cbv507VC-Zo9RnePyxiubNeP6F60_GwUppNqgEF1bDf1UqLtven4gaNoDSIR8TpBh-1EPx6zZRjDN9LEYq9OTiHqiqgq9yVIWKW_9BEjD104oBvJrTGyGbZEtEVqfrfY8ieTBQrzh5JfOHPgGY2dQus8VtMK5A"
          />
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
