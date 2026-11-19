import { ActivityKind, CoordinatesPrecision, MealInfo, PlaceImage, TimeSlot } from '../../domain/entities/activity.entity.js';
import { TransitMode } from '../../domain/entities/transit-leg.entity.js';
import { DestinationCity } from '../../domain/repositories/destination-atlas.interface.js';
import { MobilityPreference } from '../../domain/repositories/mobility-planner.interface.js';
import { CurrencyCode, MoneyAmount } from '../../domain/types/common.types.js';
import { GeoCoordinates } from '../../domain/value-objects/geo-coordinates.vo.js';
import { TravelPace, TravelStyleType } from '../../domain/value-objects/travel-style.vo.js';
import { findCityProfile } from '../geo/curated/index.js';
import { CURATED_ROUTES } from '../geo/curated/generated/curated-routes.generated.js';
import { CityProfile, CuratedDay, CuratedPlace, coordinateKey } from '../geo/destination-profile.types.js';
import { GENERIC_DAY_BLUEPRINTS, GenericPlaceBlueprint } from '../geo/generic-day-blueprints.js';
import { priceLevelFor } from '../geo/local-price-levels.js';
import { tokenizePlaceName } from '../geo/place-name.js';

export type StopRole = 'morning' | 'lunch' | 'afternoon' | 'dinner-before' | 'evening' | 'dinner-after';

export interface PlannedPlace {
  readonly role: StopRole;
  readonly kind: ActivityKind;
  readonly title: string;
  readonly description: string;
  readonly location: string;
  readonly category: string;
  readonly coordinates: GeoCoordinates;
  readonly coordinatesPrecision: CoordinatesPrecision;
  readonly durationMinutes: number;
  readonly costPerPerson: MoneyAmount;
  readonly localTip: string;
  readonly meal?: MealInfo;
  readonly image?: PlaceImage;
  readonly nextLegMode?: TransitMode;
}

export interface PlannedDay {
  readonly city: DestinationCity;
  readonly profile: CityProfile | undefined;
  readonly currency: CurrencyCode;
  readonly theme: string;
  readonly places: readonly PlannedPlace[];
}

export interface CityVisitDay {
  readonly city: DestinationCity;
  readonly indexInCity: number;
}

const MINUTES_PER_DAY = 24 * 60;
const LATEST_START_MINUTES = 23 * 60;
const TRANSFER_BUFFER_MINUTES = 10;
const SCHEDULE_STEP_MINUTES = 15;

const DAY_START_BY_PACE: Readonly<Record<TravelPace, number>> = {
  slow: 9 * 60 + 30,
  balanced: 9 * 60,
  fast: 8 * 60 + 30,
};

const EARLIEST_START_BY_ROLE: Readonly<Record<StopRole, number>> = {
  morning: 0,
  lunch: 12 * 60,
  afternoon: 13 * 60,
  'dinner-before': 18 * 60,
  evening: 18 * 60 + 30,
  'dinner-after': 19 * 60 + 30,
};

export const TIME_SLOT_BY_ROLE: Readonly<Record<StopRole, TimeSlot>> = {
  morning: 'morning',
  lunch: 'afternoon',
  afternoon: 'afternoon',
  'dinner-before': 'evening',
  evening: 'evening',
  'dinner-after': 'evening',
};

export function allocateDaysToCities(cities: readonly DestinationCity[], totalDays: number): CityVisitDay[] {
  const visitedCities = cities.slice(0, Math.min(cities.length, totalDays));
  const baseDays = Math.floor(totalDays / visitedCities.length);
  const extraDays = totalDays % visitedCities.length;

  return visitedCities.flatMap((city, cityIndex) =>
    Array.from({ length: baseDays + (cityIndex < extraDays ? 1 : 0) }, (_, indexInCity) => ({ city, indexInCity }))
  );
}

function imageFor(place: CuratedPlace): PlaceImage | undefined {
  const image = CURATED_ROUTES.images[`${coordinateKey(place.coordinates)}|${place.title}`];
  return image ? { url: image.url, credit: `Wikipedia · ${image.pageTitle}`, sourceUrl: image.pageUrl } : undefined;
}

function fromCuratedPlace(place: CuratedPlace, role: StopRole, profile: CityProfile): PlannedPlace {
  return {
    role,
    kind: place.meal ? 'meal' : 'visit',
    title: place.title,
    description: place.description,
    location: place.location,
    category: place.category,
    coordinates: GeoCoordinates.of(place.coordinates[0], place.coordinates[1]),
    coordinatesPrecision: 'exact',
    durationMinutes: place.durationMinutes,
    costPerPerson: { amount: place.costPerPerson, currency: profile.currency },
    localTip: place.localTip,
    meal: place.meal && {
      type: place.meal.type,
      cuisine: place.meal.cuisine,
      mustTry: place.meal.mustTry,
      priceRange: { min: place.meal.priceRange[0], max: place.meal.priceRange[1], currency: profile.currency },
    },
    image: imageFor(place),
    nextLegMode: place.nextLegMode,
  };
}

function curatedPlaces(day: CuratedDay, profile: CityProfile): PlannedPlace[] {
  const places: PlannedPlace[] = [
    fromCuratedPlace(day.morning, 'morning', profile),
    fromCuratedPlace(day.lunch, 'lunch', profile),
    fromCuratedPlace(day.afternoon, 'afternoon', profile),
  ];
  if (day.dinner?.placement === 'before-evening') places.push(fromCuratedPlace(day.dinner, 'dinner-before', profile));
  places.push(fromCuratedPlace(day.evening, 'evening', profile));
  if (day.dinner?.placement === 'after-evening') places.push(fromCuratedPlace(day.dinner, 'dinner-after', profile));
  return places;
}

function fromGenericBlueprint(
  blueprint: GenericPlaceBlueprint,
  role: StopRole,
  city: DestinationCity,
  currency: CurrencyCode
): PlannedPlace {
  const price = priceLevelFor(currency).prices[blueprint.priceCategory];
  const isMeal = blueprint.priceCategory === 'meal' || blueprint.priceCategory === 'dinner';
  return {
    role,
    kind: isMeal ? 'meal' : 'visit',
    title: blueprint.title(city.name),
    description: blueprint.description(city.name),
    location: blueprint.location,
    category: blueprint.category,
    coordinates: city.center.offsetBy(blueprint.bearingDegrees, blueprint.distanceFromCenterKm),
    coordinatesPrecision: 'approximate',
    durationMinutes: blueprint.durationMinutes,
    costPerPerson: { amount: price, currency },
    localTip: blueprint.localTip,
    meal: isMeal
      ? {
          type: role === 'morning' ? 'breakfast' : blueprint.priceCategory === 'dinner' ? 'dinner' : 'lunch',
          cuisine: 'Cozinha local',
          mustTry: 'O prato do dia sugerido pela casa',
          priceRange: { min: Math.round(price * 0.8), max: Math.round(price * 1.4), currency },
        }
      : undefined,
  };
}

const GENERIC_LUNCH: GenericPlaceBlueprint = {
  title: () => 'Almoço de comida local',
  description: (city) => `Um restaurante de bairro para provar a cozinha do dia a dia de ${city}.`,
  location: 'Perto das visitas da manhã',
  category: 'Almoço',
  priceCategory: 'meal',
  durationMinutes: 60,
  bearingDegrees: 45,
  distanceFromCenterKm: 0.5,
  localTip: 'Prefira os lugares cheios de moradores no horário do almoço.',
};

function genericPlaces(indexInCity: number, city: DestinationCity, currency: CurrencyCode, offset: number) {
  const blueprint = GENERIC_DAY_BLUEPRINTS[(indexInCity - offset) % GENERIC_DAY_BLUEPRINTS.length];
  const eveningIsMeal = blueprint.evening.priceCategory === 'dinner';
  const places: PlannedPlace[] = [
    fromGenericBlueprint(blueprint.morning, 'morning', city, currency),
    fromGenericBlueprint(blueprint.afternoon.priceCategory === 'meal' ? blueprint.afternoon : GENERIC_LUNCH, 'lunch', city, currency),
  ];
  if (blueprint.afternoon.priceCategory !== 'meal') {
    places.push(fromGenericBlueprint(blueprint.afternoon, 'afternoon', city, currency));
  }
  places.push(fromGenericBlueprint(blueprint.evening, 'evening', city, currency));
  return { theme: blueprint.theme(city.name), places, eveningIsMeal };
}

export function planCityDay({ city, indexInCity }: CityVisitDay): PlannedDay {
  const profile = findCityProfile(city.profileId);
  const currency = profile?.currency ?? priceLevelFor(city.currency).currency;
  const curatedDay = profile?.days[indexInCity];

  if (profile && curatedDay) {
    return { city, profile, currency, theme: curatedDay.theme, places: curatedPlaces(curatedDay, profile) };
  }

  const generic = genericPlaces(indexInCity, city, currency, profile?.days.length ?? 0);
  return { city, profile, currency, theme: generic.theme, places: generic.places };
}

export function excludedTipTerms(day: PlannedDay): Set<string> {
  return new Set(tokenizePlaceName([day.city.name, day.city.region, ...(day.profile?.aliases ?? [])].join(' ')));
}

export function dayStartMinutes(pace: TravelPace): number {
  return DAY_START_BY_PACE[pace];
}

export function nextStartMinutes(role: StopRole, readyAtMinutes: number): number {
  const rounded = Math.ceil((readyAtMinutes + TRANSFER_BUFFER_MINUTES) / SCHEDULE_STEP_MINUTES) * SCHEDULE_STEP_MINUTES;
  return Math.min(LATEST_START_MINUTES, Math.max(EARLIEST_START_BY_ROLE[role], rounded));
}

export function formatClockTime(minutesSinceMidnight: number): string {
  const normalized = ((minutesSinceMidnight % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return `${String(Math.floor(normalized / 60)).padStart(2, '0')}:${String(normalized % 60).padStart(2, '0')}`;
}

export function mobilityPreferenceFor(style: TravelStyleType): MobilityPreference {
  if (style === 'luxury') return 'comfort';
  if (style === 'budget') return 'savings';
  return 'balanced';
}

export function describeWeather(minC: number, maxC: number, rainyProbability: string): string {
  if (/^alta/i.test(rainyProbability.trim())) return 'Chuvas frequentes';
  const averageC = (minC + maxC) / 2;
  if (averageC < 8) return 'Frio';
  if (averageC < 17) return 'Fresco';
  if (averageC < 26) return 'Clima ameno';
  if (averageC < 31) return 'Quente';
  return 'Muito quente';
}

function joinNames(names: readonly string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
}

export function buildTripTitle(cities: readonly DestinationCity[]): string {
  const names = joinNames(cities.map((city) => city.name));
  const leadingRegions = new Set(cities.map((city) => city.region.split(',')[0].trim()).filter(Boolean));
  const sharedRegion = leadingRegions.size === 1 ? [...leadingRegions][0] : null;
  return sharedRegion ? `${names}, ${sharedRegion}` : names;
}

export function joinCityNames(cities: readonly DestinationCity[]): string {
  return joinNames(cities.map((city) => city.name)).replace(' & ', ' e ');
}
