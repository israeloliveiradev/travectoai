import { TransitMode, TransitVehicle } from '../../domain/entities/transit-leg.entity.js';
import { CurrencyCode } from '../../domain/types/common.types.js';

export type LatLngTuple = readonly [lat: number, lng: number];

export interface DistanceBasedFare {
  readonly baseAmount: number;
  readonly includedKm: number;
  readonly stepKm: number;
  readonly stepAmount: number;
}

export interface TransitLineProfile {
  readonly name: string;
  readonly code: string;
  readonly color: string;
  readonly operator: string;
  readonly vehicle: TransitVehicle;
  readonly averageStopSpacingKm: number;
  readonly headwayMinutes: number;
  readonly minutesPerStop: number;
  readonly fare: DistanceBasedFare;
}

export interface TransitNetworkProfile {
  readonly paymentTip: string;
  readonly lines: Readonly<Record<string, TransitLineProfile>>;
}

export interface RideHailingTariff {
  readonly serviceName: string;
  readonly baseFare: number;
  readonly perKm: number;
  readonly perMinute: number;
  readonly minimumFare: number;
  readonly roundTo: number;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner';

export interface MealDetails {
  readonly type: MealType;
  readonly cuisine: string;
  readonly mustTry: string;
  readonly priceRange: readonly [min: number, max: number];
}

export interface CuratedPlace {
  readonly title: string;
  readonly description: string;
  readonly location: string;
  readonly category: string;
  readonly coordinates: LatLngTuple;
  readonly durationMinutes: number;
  readonly costPerPerson: number;
  readonly localTip: string;
  readonly wikipedia?: `${'en' | 'pt' | 'ja'}:${string}`;
  readonly meal?: MealDetails;
  readonly nextLegMode?: TransitMode;
}

export interface CuratedMeal extends CuratedPlace {
  readonly meal: MealDetails;
}

export type DinnerPlacement = 'before-evening' | 'after-evening';

export interface CuratedDay {
  readonly theme: string;
  readonly morning: CuratedPlace;
  readonly lunch: CuratedMeal;
  readonly afternoon: CuratedPlace;
  readonly evening: CuratedPlace;
  readonly dinner?: CuratedMeal & { readonly placement: DinnerPlacement };
}

export interface CityProfile {
  readonly id: string;
  readonly name: string;
  readonly region: string;
  readonly aliases: readonly string[];
  readonly exactAliases?: readonly string[];
  readonly center: LatLngTuple;
  readonly currency: CurrencyCode;
  readonly averageCarSpeedKmh: number;
  readonly walkabilityKm: number;
  readonly rideHailing: RideHailingTariff;
  readonly transit: TransitNetworkProfile;
  readonly days: readonly CuratedDay[];
}

export const flatFare = (amount: number): DistanceBasedFare => ({
  baseAmount: amount,
  includedKm: Number.POSITIVE_INFINITY,
  stepKm: 1,
  stepAmount: 0,
});

export function orderedDayPlaces(day: CuratedDay): CuratedPlace[] {
  const places: CuratedPlace[] = [day.morning, day.lunch, day.afternoon];
  if (day.dinner?.placement === 'before-evening') places.push(day.dinner);
  places.push(day.evening);
  if (day.dinner?.placement === 'after-evening') places.push(day.dinner);
  return places;
}

export function coordinateKey([lat, lng]: LatLngTuple): string {
  return `${lat.toFixed(5)},${lng.toFixed(5)}`;
}
