import { ComponentType, ReactNode, Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useSession } from './session.js';
import { TripsProvider } from './trips.js';

function lazyPage<Module extends Record<string, unknown>>(load: () => Promise<Module>, exportName: keyof Module) {
  return lazy(() => load().then((module) => ({ default: module[exportName] as ComponentType })));
}

const LandingPage = lazyPage(() => import('../pages/LandingPage.js'), 'LandingPage');
const LoginPage = lazyPage(() => import('../pages/LoginPage.js'), 'LoginPage');
const DashboardPage = lazyPage(() => import('../pages/DashboardPage.js'), 'DashboardPage');
const NewTripPage = lazyPage(() => import('../pages/NewTripPage.js'), 'NewTripPage');
const TripPage = lazyPage(() => import('../pages/TripPage.js'), 'TripPage');
const AccountPage = lazyPage(() => import('../pages/AccountPage.js'), 'AccountPage');

function SignOut() {
  const { signOut } = useSession();
  useEffect(() => signOut(), [signOut]);
  return <Navigate to="/" replace />;
}

function RequireSession({ children }: { children: ReactNode }) {
  const { user } = useSession();
  const location = useLocation();
  if (!user) return <Navigate to="/entrar" replace state={{ from: `${location.pathname}${location.search}` }} />;
  return (
    <TripsProvider key={user.id} userId={user.id}>
      {children}
    </TripsProvider>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<div className="h-full bg-surface" />}>
      <Routes>
        {/* Landing Page (FR-01) */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/inicio" element={<LandingPage />} />
        
        {/* Auth Routes */}
        <Route path="/entrar" element={<LoginPage />} />
        <Route path="/sair" element={<SignOut />} />

        {/* Dashboard Minhas Viagens (FR-02) */}
        <Route
          path="/app"
          element={
            <RequireSession>
              <DashboardPage />
            </RequireSession>
          }
        />
        <Route
          path="/app/viagens"
          element={
            <RequireSession>
              <DashboardPage />
            </RequireSession>
          }
        />

        {/* Novo Roteiro & Orquestrador (FR-03) */}
        <Route
          path="/app/nova"
          element={
            <RequireSession>
              <NewTripPage />
            </RequireSession>
          }
        />

        {/* Workspace Roteiro & Mapa (FR-04) */}
        <Route
          path="/app/viagens/:tripId"
          element={
            <RequireSession>
              <TripPage />
            </RequireSession>
          }
        />
        <Route
          path="/app/roteiro"
          element={
            <RequireSession>
              <TripPage />
            </RequireSession>
          }
        />
        <Route
          path="/app/explorar"
          element={
            <RequireSession>
              <TripPage />
            </RequireSession>
          }
        />

        {/* User Account */}
        <Route
          path="/app/conta"
          element={
            <RequireSession>
              <AccountPage />
            </RequireSession>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
