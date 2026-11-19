import { Coordinates, TravelPreferenceFormValues } from '../../types/index.js';

export interface TripSuggestion {
  id: string;
  label: string;
  blurb: string;
  center: Coordinates;
  destinationIds: readonly string[];
  values: Omit<TravelPreferenceFormValues, 'departureDate'>;
}

export const TRIP_SUGGESTIONS: readonly TripSuggestion[] = [
  {
    id: 'texas',
    label: 'Austin & San Antonio',
    blurb: 'Música ao vivo, missões espanholas e churrasco texano',
    center: { lat: 29.85, lng: -98.12 },
    destinationIds: ['austin', 'san-antonio'],
    values: {
      destination: 'Austin & San Antonio, Texas',
      days: 10,
      budgetAmount: 10000,
      budgetCurrency: 'BRL',
      styleType: 'cultural',
      stylePace: 'balanced',
      travelersCount: 2,
      specialInterests: ['música ao vivo', 'churrasco', 'missões'],
    },
  },
  {
    id: 'tokyo',
    label: 'Tóquio',
    blurb: 'Templos, metrô e becos de yakitori',
    center: { lat: 35.6812, lng: 139.7671 },
    destinationIds: ['tokyo'],
    values: {
      destination: 'Tóquio',
      days: 4,
      budgetAmount: 12000,
      budgetCurrency: 'BRL',
      styleType: 'cultural',
      stylePace: 'balanced',
      travelersCount: 2,
      specialInterests: ['templos', 'gastronomia', 'akihabara'],
    },
  },
  {
    id: 'paris',
    label: 'Paris',
    blurb: 'Museus, Montmartre e o Sena ao anoitecer',
    center: { lat: 48.8566, lng: 2.3522 },
    destinationIds: ['paris'],
    values: {
      destination: 'Paris',
      days: 3,
      budgetAmount: 9000,
      budgetCurrency: 'BRL',
      styleType: 'gastronomic',
      stylePace: 'balanced',
      travelersCount: 2,
      specialInterests: ['louvre', 'montmartre', 'bistrôs'],
    },
  },
  {
    id: 'rio',
    label: 'Rio de Janeiro',
    blurb: 'Cristo, Santa Teresa e pôr do sol no Arpoador',
    center: { lat: -22.9068, lng: -43.1729 },
    destinationIds: ['rio-de-janeiro'],
    values: {
      destination: 'Rio de Janeiro',
      days: 3,
      budgetAmount: 4500,
      budgetCurrency: 'BRL',
      styleType: 'relax',
      stylePace: 'slow',
      travelersCount: 2,
      specialInterests: ['arpoador', 'santa teresa', 'samba'],
    },
  },
  {
    id: 'rome',
    label: 'Roma',
    blurb: 'Coliseu, Vaticano e jantar em Trastevere',
    center: { lat: 41.9028, lng: 12.4964 },
    destinationIds: ['rome'],
    values: {
      destination: 'Roma',
      days: 4,
      budgetAmount: 8500,
      budgetCurrency: 'BRL',
      styleType: 'cultural',
      stylePace: 'balanced',
      travelersCount: 2,
      specialInterests: ['coliseu', 'vaticano', 'trastevere'],
    },
  },
];

export function suggestionForDestination(destinationId: string): TripSuggestion | undefined {
  return TRIP_SUGGESTIONS.find((suggestion) => suggestion.destinationIds.includes(destinationId));
}

export function defaultDepartureDate(): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 30);
  return date.toISOString().slice(0, 10);
}
