import React, { useState } from 'react';
import { useTheme } from '../../hooks/useTheme.js';
import { Link } from 'react-router-dom';

export const DashboardHeader: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [selectedCurrency, setSelectedCurrency] = useState<'BRL' | 'USD' | 'EUR' | 'JPY'>('BRL');
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-64 right-0 h-16 bg-surface-container-lowest/85 backdrop-blur-md shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between px-space-base gap-space-base">
      <div className="flex items-center gap-space-sm">
        <div className="hidden md:inline-flex items-center bg-surface-container-low px-space-sm py-space-xxs rounded-full font-label-data-sm text-label-data-sm text-on-surface-variant">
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
      </div>

      <div className="flex items-center gap-space-sm">
        {/* Live Transit API Status */}
        <div className="flex items-center gap-space-xs bg-surface-container-low px-space-sm py-space-xxs rounded-full">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-secondary"></span>
          </span>
          <span className="font-label-data-sm text-label-data-sm text-on-surface-variant">
            Live Transit API: <span className="text-secondary font-semibold">Online</span>
          </span>
        </div>

        {/* Dark/Light Mode Toggle */}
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

        {/* Profile Avatar & Dropdown */}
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
                to="/"
                onClick={() => setUserMenuOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-sm text-on-surface hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-base text-primary">explore</span>
                Início (Landing)
              </Link>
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
    </header>
  );
};
