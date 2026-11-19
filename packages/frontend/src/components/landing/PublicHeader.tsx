import { Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSession } from '../../app/session.js';
import { useTheme } from '../../hooks/useTheme.js';
import { cn } from '../../lib/cn.js';
import { IconButton } from '../ui/Button.js';
import { TravectoLogoLink } from '../ui/TravectoMark.js';

const SECTION_LINKS = [
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#destinos', label: 'Destinos' },
  { href: '#preco', label: 'Preço' },
];

const LINK_BUTTON = 'pressable inline-flex h-8 items-center rounded-control px-3 text-sm font-semibold';

export function PublicHeader({ showSections = false, showAuthLinks = true }: { showSections?: boolean; showAuthLinks?: boolean }) {
  const { user } = useSession();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="material sticky top-0 z-40 border-b border-hairline bg-canvas/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <TravectoLogoLink to="/" label="Travecto, página inicial" />
          {showSections && (
            <nav aria-label="Seções da página" className="hidden items-center gap-1 md:flex">
              {SECTION_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="rounded-full px-3 py-1.5 text-sm font-medium text-ink-2 transition-colors duration-150 hover:text-ink"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <IconButton label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'} onClick={toggleTheme}>
            {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
          </IconButton>
          {!showAuthLinks ? null : user ? (
            <Link to="/app" className={cn(LINK_BUTTON, 'bg-ink text-ink-inverse hover:bg-ink/90')}>
              Abrir o Travecto
            </Link>
          ) : (
            <>
              <Link to="/entrar" className={cn(LINK_BUTTON, 'text-ink-2 hover:bg-surface-2 hover:text-ink')}>
                Entrar
              </Link>
              <Link
                to="/entrar?modo=cadastro"
                className={cn(LINK_BUTTON, 'hidden bg-ink text-ink-inverse hover:bg-ink/90 sm:inline-flex')}
              >
                Começar grátis
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
