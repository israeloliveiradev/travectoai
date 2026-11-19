import { CurrencyCode } from '../../domain/types/common.types.js';
import { RideHailingTariff } from './destination-profile.types.js';

export type PriceCategory = 'free' | 'museum' | 'garden' | 'market' | 'meal' | 'dinner' | 'nightlife' | 'viewpoint';

export interface LocalPriceLevel {
  readonly currency: CurrencyCode;
  readonly prices: Readonly<Record<PriceCategory, number>>;
  readonly rideHailing: RideHailingTariff;
}

const PRICE_LEVELS: Readonly<Record<string, LocalPriceLevel>> = {
  USD: {
    currency: 'USD',
    prices: { free: 0, museum: 18, garden: 10, market: 20, meal: 20, dinner: 40, nightlife: 30, viewpoint: 20 },
    rideHailing: { serviceName: 'Uber', baseFare: 3, perKm: 1.2, perMinute: 0.3, minimumFare: 8, roundTo: 1 },
  },
  EUR: {
    currency: 'EUR',
    prices: { free: 0, museum: 15, garden: 6, market: 15, meal: 18, dinner: 35, nightlife: 25, viewpoint: 12 },
    rideHailing: { serviceName: 'Uber', baseFare: 2, perKm: 1.1, perMinute: 0.3, minimumFare: 8, roundTo: 1 },
  },
  GBP: {
    currency: 'GBP',
    prices: { free: 0, museum: 0, garden: 8, market: 15, meal: 16, dinner: 35, nightlife: 25, viewpoint: 25 },
    rideHailing: { serviceName: 'Uber', baseFare: 2.5, perKm: 1.25, perMinute: 0.2, minimumFare: 6, roundTo: 1 },
  },
  CHF: {
    currency: 'CHF',
    prices: { free: 0, museum: 18, garden: 8, market: 20, meal: 28, dinner: 55, nightlife: 30, viewpoint: 20 },
    rideHailing: { serviceName: 'Uber', baseFare: 6, perKm: 2.5, perMinute: 0.4, minimumFare: 15, roundTo: 1 },
  },
  CAD: {
    currency: 'CAD',
    prices: { free: 0, museum: 25, garden: 12, market: 22, meal: 25, dinner: 50, nightlife: 35, viewpoint: 30 },
    rideHailing: { serviceName: 'Uber', baseFare: 3.5, perKm: 1.4, perMinute: 0.35, minimumFare: 10, roundTo: 1 },
  },
  AUD: {
    currency: 'AUD',
    prices: { free: 0, museum: 25, garden: 12, market: 25, meal: 28, dinner: 55, nightlife: 35, viewpoint: 30 },
    rideHailing: { serviceName: 'Uber', baseFare: 3.5, perKm: 1.5, perMinute: 0.4, minimumFare: 11, roundTo: 1 },
  },
  JPY: {
    currency: 'JPY',
    prices: { free: 0, museum: 1500, garden: 500, market: 2500, meal: 1500, dinner: 5000, nightlife: 4000, viewpoint: 2500 },
    rideHailing: { serviceName: 'Uber Taxi', baseFare: 500, perKm: 400, perMinute: 0, minimumFare: 500, roundTo: 100 },
  },
  BRL: {
    currency: 'BRL',
    prices: { free: 0, museum: 30, garden: 20, market: 50, meal: 50, dinner: 110, nightlife: 70, viewpoint: 40 },
    rideHailing: { serviceName: 'UberX', baseFare: 2.5, perKm: 1.6, perMinute: 0.3, minimumFare: 8, roundTo: 1 },
  },
};

export function priceLevelFor(currency: CurrencyCode): LocalPriceLevel {
  return PRICE_LEVELS[currency.toUpperCase()] ?? PRICE_LEVELS.USD;
}
