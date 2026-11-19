import { useEffect, useState } from 'react';
import { PlaceImage } from '../types/index.js';

export interface CuratedDestination {
  id: string;
  name: string;
  region: string;
  curatedDays: number;
  highlights: string[];
  transitLegs: number;
  cover?: PlaceImage;
}

export type DestinationsState =
  | { status: 'loading'; destinations: CuratedDestination[] }
  | { status: 'ready'; destinations: CuratedDestination[] }
  | { status: 'failed'; destinations: CuratedDestination[] };

let cache: CuratedDestination[] | null = null;
let pending: Promise<CuratedDestination[]> | null = null;

function loadDestinations(): Promise<CuratedDestination[]> {
  if (cache) return Promise.resolve(cache);
  pending ??= fetch('/api/destinations')
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json() as Promise<{ data?: CuratedDestination[] }>;
    })
    .then((json) => {
      cache = json.data ?? [];
      return cache;
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}

export function useDestinations(): DestinationsState {
  const [state, setState] = useState<DestinationsState>(() =>
    cache ? { status: 'ready', destinations: cache } : { status: 'loading', destinations: [] }
  );

  useEffect(() => {
    let isMounted = true;
    loadDestinations()
      .then((destinations) => isMounted && setState({ status: 'ready', destinations }))
      .catch(() => isMounted && setState({ status: 'failed', destinations: [] }));
    return () => {
      isMounted = false;
    };
  }, []);

  return state;
}
