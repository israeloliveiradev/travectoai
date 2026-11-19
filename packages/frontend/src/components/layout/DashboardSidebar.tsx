import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface DashboardSidebarProps {
  currentPath?: 'landing' | 'trips' | 'new-trip' | 'itinerary';
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({ currentPath }) => {
  const location = useLocation();

  const isTrips = currentPath === 'trips' || location.pathname === '/app';
  const isNewTrip = currentPath === 'new-trip' || location.pathname === '/app/nova';
  const isItinerary = currentPath === 'itinerary' || location.pathname.includes('/viagens/');

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-surface-container-low z-50 flex flex-col pt-space-base pb-space-lg">
      {/* Brand Header */}
      <div className="flex items-center gap-space-sm px-space-base mb-space-lg">
        <Link to="/" className="flex items-center gap-space-sm">
          <img
            alt="Travecto Logo"
            className="h-8 w-auto object-contain"
            src="https://lh3.googleusercontent.com/aida/ALJJyrCGTLOodCeh1BybTeAYb1nwGPCKnWavgzwLucKMh91XxnFP6SMDpwUkDK_tzCgQ8hhFNFh_b6OY6oT8Cbv507VC-Zo9RnePyxiubNeP6F60_GwUppNqgEF1bDf1UqLtven4gaNoDSIR8TpBh-1EPx6zZRjDN9LEYq9OTiHqiqgq9yVIWKW_9BEjD104oBvJrTGyGbZEtEVqfrfY8ieTBQrzh5JfOHPgGY2dQus8VtMK5A"
          />
          <span className="font-headline-sm text-headline-sm text-on-surface tracking-tight">Travecto</span>
        </Link>
      </div>

      {/* Section Eyebrow */}
      <div className="px-space-base mb-space-sm">
        <span className="font-badge-transit text-badge-transit uppercase tracking-wider text-outline">
          Workspace &amp; Rotas
        </span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-space-sm flex flex-col gap-space-xxs">
        <Link
          to="/"
          className="flex items-center gap-space-sm px-space-base py-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors font-body-md text-body-md"
        >
          <span className="material-symbols-outlined text-lg">explore</span>
          Início (Landing)
        </Link>

        <Link
          to="/app"
          className={`flex items-center gap-space-sm px-space-base py-space-sm rounded-lg transition-colors ${
            isTrips
              ? 'bg-primary-container text-on-primary-container font-headline-sm'
              : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface font-body-md text-body-md'
          }`}
        >
          <span className="material-symbols-outlined text-lg">luggage</span>
          Minhas Viagens
        </Link>

        <Link
          to="/app/nova"
          className={`flex items-center gap-space-sm px-space-base py-space-sm rounded-lg transition-colors ${
            isNewTrip
              ? 'bg-primary-container text-on-primary-container font-headline-sm'
              : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface font-body-md text-body-md'
          }`}
        >
          <span className="material-symbols-outlined text-lg">edit_calendar</span>
          Novo Roteiro
        </Link>

        <Link
          to="/app/viagens/tokyo-day-01"
          className={`flex items-center gap-space-sm px-space-base py-space-sm rounded-lg transition-colors ${
            isItinerary
              ? 'bg-primary-container text-on-primary-container font-headline-sm'
              : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface font-body-md text-body-md'
          }`}
        >
          <span className="material-symbols-outlined text-lg">alt_route</span>
          Explorar Rotas
        </Link>
      </nav>

      {/* GTFS Live Indicator Footer Card */}
      <div className="px-space-base pt-space-base">
        <div className="bg-surface-container p-space-sm rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-space-xs">
            <span className="h-2 w-2 rounded-full bg-secondary inline-block animate-pulse"></span>
            <span className="font-label-data-sm text-label-data-sm text-on-surface">Transit GTFS</span>
          </div>
          <span className="font-label-data-sm text-label-data-sm text-secondary font-semibold">99.8% Live</span>
        </div>
      </div>
    </aside>
  );
};
