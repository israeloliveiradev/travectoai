import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TravectoLogo } from '../common/TravectoLogo.js';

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
        <Link to="/app" className="flex items-center gap-space-sm group">
          <TravectoLogo className="h-8 w-8 transition-transform group-hover:scale-105" />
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

        <div className="pt-space-md mt-auto border-t border-surface-container/60">
          <Link
            to="/"
            className="flex items-center gap-space-sm px-space-base py-space-xs rounded-lg text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors font-body-sm text-body-sm"
          >
            <span className="material-symbols-outlined text-base">explore</span>
            Página Institucional (Landing)
          </Link>
        </div>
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
