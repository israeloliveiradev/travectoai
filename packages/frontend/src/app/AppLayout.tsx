import { ChevronDown, LogOut, Moon, Plus, SquareTerminal, Sun, UserRound } from 'lucide-react';
import { RefObject, Suspense, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { InspectorOpenSource, TechInspector } from '../components/inspector/TechInspector.js';
import { Button } from '../components/ui/Button.js';
import { TravectoLogoLink } from '../components/ui/TravectoMark.js';
import { WORST_CASE_ITINERARY } from '../fixtures/worst-case-itinerary.js';
import { useCommandShortcut } from '../hooks/useCommandShortcut.js';
import { useTheme } from '../hooks/useTheme.js';
import { cn } from '../lib/cn.js';
import { InspectorProvider, useInspectorData } from './inspector.js';
import { initialsOf, useSession } from './session.js';

const SHORTCUT_LABEL = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K';

function UserMenu({ onOpenInspector }: { onOpenInspector: () => void }) {
  const { user } = useSession();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const close = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && setIsOpen(false);
    window.addEventListener('mousedown', close);
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('mousedown', close);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  if (!user) return null;

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="pressable flex h-9 items-center gap-2 rounded-full border border-hairline bg-surface pl-1 pr-2.5 shadow-card hover:border-strong"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-2xs font-bold text-ink-inverse">
          {initialsOf(user.name)}
        </span>
        <span className="hidden max-w-[9rem] truncate text-sm font-medium text-ink sm:block">{user.name.split(' ')[0]}</span>
        <ChevronDown className="h-3.5 w-3.5 text-ink-3" aria-hidden />
      </button>
      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-11 z-50 w-60 origin-top-right rounded-card border border-hairline bg-surface p-1.5 shadow-float"
        >
          <div className="px-2.5 py-2">
            <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
            <p className="truncate text-xs text-ink-3">{user.email}</p>
          </div>
          <div className="my-1 h-px bg-[var(--hairline)]" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              navigate('/app/conta');
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-ink hover:bg-surface-2"
          >
            <UserRound className="h-4 w-4 text-ink-3" aria-hidden />
            Minha conta
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              onOpenInspector();
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-ink hover:bg-surface-2"
          >
            <SquareTerminal className="h-4 w-4 text-ink-3" aria-hidden />
            Inspetor técnico
            <kbd className="ml-auto hidden font-sans text-2xs text-ink-3 lg:inline">{SHORTCUT_LABEL}</kbd>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => navigate('/sair')}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-ink hover:bg-surface-2"
          >
            <LogOut className="h-4 w-4 text-ink-3" aria-hidden />
            Sair
          </button>
        </div>
      )}
    </div>
  );
}

const NAV_LINK_CLASS = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-full px-3 py-1.5 text-sm font-medium transition-colors duration-150',
    isActive ? 'bg-surface-2 text-ink' : 'text-ink-2 hover:text-ink'
  );

const WORST_CASE_PATH = `/app/viagens/${WORST_CASE_ITINERARY.id}`;

function LayoutInspector({ isOpen, source, onClose, triggerRef }: {
  isOpen: boolean;
  source: InspectorOpenSource;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement>;
}) {
  const data = useInspectorData();
  const navigate = useNavigate();
  const isWorstCase = useLocation().pathname === WORST_CASE_PATH;

  const toggleWorstCase = () => {
    onClose();
    navigate(isWorstCase ? '/app' : WORST_CASE_PATH);
  };

  return (
    <TechInspector
      isOpen={isOpen}
      openSource={source}
      returnFocusRef={triggerRef}
      stepEvents={data.stepEvents}
      currentStep={data.currentStep}
      itinerary={data.itinerary}
      isWorstCase={isWorstCase}
      onToggleWorstCase={toggleWorstCase}
      onClose={onClose}
    />
  );
}

const PAGES_WITH_OWN_NEW_TRIP_ACTION = new Set(['/app', '/app/nova']);

export function AppLayout() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const searchParams = new URLSearchParams(search);
  const initialInspectorOpen = searchParams.get('inspector') === 'true';
  const showsNewTripButton = !PAGES_WITH_OWN_NEW_TRIP_ACTION.has(pathname.replace(/\/$/, ''));
  const [inspector, setInspector] = useState<{ isOpen: boolean; source: InspectorOpenSource }>({
    isOpen: initialInspectorOpen,
    source: 'pointer',
  });
  const triggerRef = useRef<HTMLButtonElement>(null);

  useCommandShortcut('k', () => setInspector((current) => ({ isOpen: !current.isOpen, source: 'keyboard' })));

  return (
    <InspectorProvider>
      <div className="flex h-dvh flex-col overflow-hidden bg-canvas">
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-hairline bg-canvas px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-5">
            <TravectoLogoLink to="/app" label="Travecto, minhas viagens" />
            <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
              <NavLink to="/app" end className={NAV_LINK_CLASS}>
                Minhas viagens
              </NavLink>
              <NavLink to="/app/conta" className={NAV_LINK_CLASS}>
                Conta
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setInspector({ isOpen: true, source: 'pointer' })}
              className="pressable flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:border-accent hover:bg-accent/20"
              title="Abrir Inspetor Técnico Dev / Modo Banca (Ctrl + K)"
            >
              <SquareTerminal className="h-3.5 w-3.5" aria-hidden />
              <span>Inspetor Técnico</span>
              <span className="hidden md:inline rounded bg-accent/20 px-1 font-mono text-[10px] uppercase">
                {SHORTCUT_LABEL}
              </span>
            </button>
            {showsNewTripButton && (
              <Button size="sm" variant="primary" onClick={() => navigate('/app/nova')}>
                <Plus className="h-3.5 w-3.5" aria-hidden />
                Nova viagem
              </Button>
            )}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
              title={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
              className="pressable flex h-9 w-9 items-center justify-center rounded-control text-ink-2 hover:bg-surface-2 hover:text-ink"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
            </button>
            <UserMenu onOpenInspector={() => setInspector({ isOpen: true, source: 'pointer' })} />
          </div>
        </header>

        <div className="relative min-h-0 flex-1">
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </div>
      </div>

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setInspector({ isOpen: true, source: 'pointer' })}
        aria-label={`Abrir inspetor técnico (${SHORTCUT_LABEL})`}
        title={`Inspetor técnico · ${SHORTCUT_LABEL}`}
        className="pressable fixed bottom-4 left-4 z-30 hidden h-9 w-9 items-center justify-center rounded-full border border-hairline bg-surface/90 text-ink-3 opacity-70 shadow-card backdrop-blur hover:text-ink hover:opacity-100 lg:flex"
      >
        <SquareTerminal className="h-4 w-4" aria-hidden />
      </button>

      <LayoutInspector
        isOpen={inspector.isOpen}
        source={inspector.source}
        triggerRef={triggerRef}
        onClose={() => setInspector((current) => ({ ...current, isOpen: false }))}
      />
    </InspectorProvider>
  );
}
