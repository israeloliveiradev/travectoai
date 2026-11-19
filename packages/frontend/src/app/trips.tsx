import { ReactNode, createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Itinerary, OrchestrationStepEvent } from '../types/index.js';

export interface SavedTrip {
  id: string;
  savedAt: string;
  itinerary: Itinerary;
  stepEvents: OrchestrationStepEvent[];
}

interface TripsValue {
  trips: SavedTrip[];
  getTrip: (id: string) => SavedTrip | undefined;
  saveTrip: (itinerary: Itinerary, stepEvents: OrchestrationStepEvent[]) => SavedTrip;
  restoreTrip: (trip: SavedTrip) => void;
  removeTrip: (id: string) => void;
  clearTrips: () => void;
}

const TripsContext = createContext<TripsValue | null>(null);

const storageKeyFor = (userId: string) => `travecto-trips:${userId}`;

function readTrips(userId: string): SavedTrip[] {
  try {
    const raw = localStorage.getItem(storageKeyFor(userId));
    return raw ? (JSON.parse(raw) as SavedTrip[]) : [];
  } catch {
    return [];
  }
}

const newestFirst = (first: SavedTrip, second: SavedTrip) => second.savedAt.localeCompare(first.savedAt);

export function TripsProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const [trips, setTrips] = useState(() => readTrips(userId));
  const latest = useRef(trips);
  latest.current = trips;

  const persist = useCallback(
    (next: SavedTrip[]) => {
      try {
        localStorage.setItem(storageKeyFor(userId), JSON.stringify(next));
      } catch {
        throw new Error('O armazenamento do navegador está cheio. Apague viagens antigas para salvar novas.');
      }
      latest.current = next;
      setTrips(next);
    },
    [userId]
  );

  const saveTrip = useCallback(
    (itinerary: Itinerary, stepEvents: OrchestrationStepEvent[]) => {
      const trip: SavedTrip = { id: itinerary.id, savedAt: new Date().toISOString(), itinerary, stepEvents };
      persist([trip, ...latest.current.filter((candidate) => candidate.id !== trip.id)]);
      return trip;
    },
    [persist]
  );

  const restoreTrip = useCallback(
    (trip: SavedTrip) => persist([...latest.current.filter((candidate) => candidate.id !== trip.id), trip].sort(newestFirst)),
    [persist]
  );

  const removeTrip = useCallback((id: string) => persist(latest.current.filter((trip) => trip.id !== id)), [persist]);
  const clearTrips = useCallback(() => persist([]), [persist]);
  const getTrip = useCallback((id: string) => trips.find((trip) => trip.id === id), [trips]);

  const value = useMemo(
    () => ({ trips, getTrip, saveTrip, restoreTrip, removeTrip, clearTrips }),
    [trips, getTrip, saveTrip, restoreTrip, removeTrip, clearTrips]
  );
  return <TripsContext.Provider value={value}>{children}</TripsContext.Provider>;
}

export function useTrips(): TripsValue {
  const value = useContext(TripsContext);
  if (!value) throw new Error('useTrips precisa estar dentro de TripsProvider.');
  return value;
}
