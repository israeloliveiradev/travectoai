import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme.js';

interface PublicHeaderProps {
  activePath?: 'landing' | 'trips' | 'new-trip' | 'itinerary';
}

export const PublicHeader: React.FC<PublicHeaderProps> = ({ activePath = 'landing' }) => {
  const { theme, toggleTheme } = useTheme();
  const [selectedCurrency, setSelectedCurrency] = useState<'BRL' | 'USD' | 'EUR' | 'JPY'>('BRL');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();

  const isCurrent = (path: string) => {
    if (activePath === 'landing' && location.pathname === '/') return true;
    if (activePath === 'trips' && location.pathname === '/app') return true;
    if (activePath === 'new-trip' && location.pathname === '/app/nova') return true;
    if (activePath === 'itinerary' && location.pathname.includes('/viagens/')) return true;
    return false;
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface-container-lowest/85 backdrop-blur-md shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-16 w-full px-gutter flex items-center justify-between gap-space-base">
        {/* Brand & Main Nav */}
        <div className="flex items-center gap-space-lg">
          <Link to="/" className="flex items-center gap-space-sm group">
            <img
              alt="Travecto Logo"
              className="h-8 w-auto object-contain transition-transform group-hover:scale-105"
              src="https://lh3.googleusercontent.com/aida/ALJJyrCGTLOodCeh1BybTeAYb1nwGPCKnWavgzwLucKMh91XxnFP6SMDpwUkDK_tzCgQ8hhFNFh_b6OY6oT8Cbv507VC-Zo9RnePyxiubNeP6F60_GwUppNqgEF1bDf1UqLtven4gaNoDSIR8TpBh-1EPx6zZRjDN9LEYq9OTiHqiqgq9yVIWKW_9BEjD104oBvJrTGyGbZEtEVqfrfY8ieTBQrzh5JfOHPgGY2dQus8VtMK5A"
            />
            <span className="font-headline-sm text-headline-sm text-on-surface tracking-tight">Travecto</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-space-xs">
            <Link
              to="/"
              className={`px-space-md py-space-xs rounded transition-colors ${
                isCurrent('/') || activePath === 'landing'
                  ? 'bg-primary-container text-on-primary-container font-headline-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-body-md text-body-md'
              }`}
            >
              Início
            </Link>
            <Link
              to="/app"
              className={`px-space-md py-space-xs rounded transition-colors ${
                activePath === 'trips'
                  ? 'bg-primary-container text-on-primary-container font-headline-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-body-md text-body-md'
              }`}
            >
              Minhas Viagens
            </Link>
            <Link
              to="/app/nova"
              className={`px-space-md py-space-xs rounded transition-colors ${
                activePath === 'new-trip'
                  ? 'bg-primary-container text-on-primary-container font-headline-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-body-md text-body-md'
              }`}
            >
              Novo Roteiro
            </Link>
            <Link
              to="/app/viagens/tokyo-day-01"
              className={`px-space-md py-space-xs rounded transition-colors ${
                activePath === 'itinerary'
                  ? 'bg-primary-container text-on-primary-container font-headline-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-body-md text-body-md'
              }`}
            >
              Explorar Rotas
            </Link>
          </nav>
        </div>

        {/* Global Controls & Profile */}
        <div className="flex items-center gap-space-sm">
          {/* Currency Selector */}
          <div className="hidden sm:inline-flex items-center bg-surface-container-low px-space-sm py-space-xxs rounded-full font-label-data-sm text-label-data-sm text-on-surface-variant">
            {(['BRL', 'USD', 'EUR', 'JPY'] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setSelectedCurrency(curr)}
                className={`px-space-xs py-space-xxs rounded-full transition-all ${
                  selectedCurrency === curr
                    ? 'bg-surface-container-lowest text-on-surface font-semibold shadow-sm'
                    : 'hover:text-on-surface'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>

          {/* Live Transit API Status Badge */}
          <div className="hidden xl:flex items-center gap-space-xs bg-surface-container-low px-space-sm py-space-xxs rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-secondary"></span>
            </span>
            <span className="font-label-data-sm text-label-data-sm text-on-surface-variant">
              Live Transit API: <span className="text-secondary font-semibold">Online</span>
            </span>
          </div>

          {/* Dark / Light Mode Toggle */}
          <button
            aria-label="Toggle Dark/Light Mode"
            onClick={toggleTheme}
            className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
            type="button"
          >
            <span className="material-symbols-outlined text-lg">
              {theme === 'dark' ? 'dark_mode' : 'light_mode'}
            </span>
          </button>

          {/* Profile & Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-space-xs pl-space-xs focus:outline-none"
            >
              <img
                alt="Profile"
                className="w-8 h-8 rounded-full object-cover ring-2 ring-primary/20"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCx0QlsORyMAT2HevNYiNgAEHltSS0re2cU0FBvhfG-QliTKsGaOokg0q6PLQWcpUBvu8QAnBaiGMayhVy_lhzVIX03-xT3nZzNALN_Li6KgpbPevFOKILcYVfCT2dGaBrgFq17YwWis1y7S24YSOawG4IKxGqBQj0nf1MuTIjx3rnWvSR7MwO7jtjWngko7XJq8cYaAXagRG0R_gNJKA4zqytKJJVBvOEWUU9mUz6g"
              />
              <span className="material-symbols-outlined text-on-surface-variant text-base cursor-pointer">
                expand_more
              </span>
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 top-11 w-56 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/30 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-4 py-2 border-b border-surface-container">
                  <p className="font-headline-sm text-sm text-on-surface">Sofia Mendes</p>
                  <p className="font-body-sm text-xs text-on-surface-variant">sofia.mendes@travecto.app</p>
                </div>
                <Link
                  to="/app"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-on-surface hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-base text-primary">luggage</span>
                  Minhas Viagens
                </Link>
                <Link
                  to="/app/nova"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-on-surface hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-base text-secondary">add_circle</span>
                  Novo Roteiro
                </Link>
                <Link
                  to="/app/viagens/tokyo-day-01"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-on-surface hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-base text-tertiary">alt_route</span>
                  Roteiro de Tóquio
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
