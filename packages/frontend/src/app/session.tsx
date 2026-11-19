import { ReactNode, createContext, useCallback, useContext, useMemo, useState } from 'react';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  memberSince: string;
}

interface SessionValue {
  user: DemoUser | null;
  signIn: (credentials: { email: string; name?: string }) => DemoUser;
  updateProfile: (changes: Pick<DemoUser, 'name'>) => void;
  signOut: () => void;
}

const STORAGE_KEY = 'travecto-session';

export const DEMO_ACCOUNT = { email: 'sofia.mendes@travecto.app', password: 'viajar2026', name: 'Sofia Mendes' } as const;

export const DEFAULT_USER: DemoUser = {
  id: 'sofia-mendes',
  name: 'Sofia Mendes',
  email: 'sofia.mendes@travecto.app',
  memberSince: '2025-01-15T00:00:00.000Z',
};

const SessionContext = createContext<SessionValue | null>(null);

function readStoredUser(): DemoUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DemoUser) : DEFAULT_USER;
  } catch {
    return DEFAULT_USER;
  }
}

function nameFromEmail(email: string): string {
  const handle = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
  return handle.replace(/\b\p{L}/gu, (letter) => letter.toUpperCase()) || 'Viajante';
}

function userIdFor(email: string): string {
  let hash = 0;
  for (const character of email.toLowerCase()) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return `user-${hash.toString(36)}`;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(readStoredUser);

  const persist = (next: DemoUser | null) => {
    setUser(next);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      return;
    }
  };

  const signIn = useCallback((credentials: { email: string; name?: string }) => {
    const email = credentials.email.trim().toLowerCase();
    const next: DemoUser = {
      id: userIdFor(email),
      email,
      name: credentials.name?.trim() || (email === DEMO_ACCOUNT.email ? DEMO_ACCOUNT.name : nameFromEmail(email)),
      memberSince: new Date().toISOString(),
    };
    persist(next);
    return next;
  }, []);

  const updateProfile = useCallback(
    (changes: Pick<DemoUser, 'name'>) => {
      if (user) persist({ ...user, ...changes });
    },
    [user]
  );

  const signOut = useCallback(() => persist(null), []);

  const value = useMemo(() => ({ user, signIn, updateProfile, signOut }), [user, signIn, updateProfile, signOut]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession precisa estar dentro de SessionProvider.');
  return value;
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || 'V';
}
