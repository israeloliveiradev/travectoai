import { Link } from 'react-router-dom';

export function TravectoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="8" className="fill-ink" />
      <path d="M9 21.5 15.5 11l7.5 10" fill="none" className="stroke-ink-inverse" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="9" cy="21.5" r="2.6" className="fill-ink-inverse" />
      <circle cx="23" cy="21" r="2.6" className="fill-accent" />
    </svg>
  );
}

export function TravectoLogoLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="flex items-center gap-2 rounded-control" aria-label={label}>
      <TravectoMark className="h-7 w-7" />
      <span className="text-md font-semibold tracking-[-0.01em] text-ink">Travecto</span>
    </Link>
  );
}
