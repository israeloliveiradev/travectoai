import { z } from 'zod';
import { Activity } from '../../domain/entities/activity.entity.js';
import { DayPlan } from '../../domain/entities/day-plan.entity.js';
import { Itinerary } from '../../domain/entities/itinerary.entity.js';
import { PublicTransitOption, RoutePath, TransitLeg, TransitStop } from '../../domain/entities/transit-leg.entity.js';

const CLOCK_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

export const CoordinatesSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export const MoneySchema = z.object({
  amount: z.number().nonnegative(),
  currency: z.string().length(3),
});

export const PriceRangeSchema = z
  .object({
    min: z.number().nonnegative(),
    max: z.number().nonnegative(),
    currency: z.string().length(3),
  })
  .refine((range) => range.min <= range.max, { message: 'O preço mínimo não pode superar o máximo.' });

export const RouteStepSchema = z.object({
  instruction: z.string().min(1),
  distanceMeters: z.number().int().nonnegative(),
});

export const RoutePathSchema = z.object({
  distanceMeters: z.number().int().nonnegative(),
  durationMinutes: z.number().int().positive(),
  geometry: z.string().min(1),
  steps: z.array(RouteStepSchema),
});

export const TransitStopSchema = z.object({
  name: z.string().min(1),
  coordinates: CoordinatesSchema,
});

export const PublicTransitSchema = z.object({
  lineName: z.string().min(1),
  lineCode: z.string().min(1),
  lineColor: z.string().regex(HEX_COLOR),
  operator: z.string().min(1),
  vehicle: z.enum(['metro', 'rapid_bus', 'bus', 'tram', 'train']),
  direction: z.string(),
  headwayMinutes: z.number().int().positive(),
  boardingStop: TransitStopSchema,
  alightingStop: TransitStopSchema,
  intermediateStops: z.array(z.string()),
  stopCount: z.number().int().positive(),
  walkToStop: RoutePathSchema,
  waitMinutes: z.number().int().nonnegative(),
  rideMinutes: z.number().int().positive(),
  rideGeometry: z.string().min(1),
  walkFromStop: RoutePathSchema,
  durationMinutes: z.number().int().positive(),
  fareEstimate: MoneySchema,
  paymentTip: z.string(),
});

export const RideHailingSchema = z.object({
  serviceName: z.string().min(1),
  estimatedPriceRange: PriceRangeSchema,
  durationMinutes: z.number().int().positive(),
  distanceKm: z.number().nonnegative(),
  geometry: z.string().min(1),
});

export const WalkingSchema = z.object({
  distanceMeters: z.number().int().positive(),
  durationMinutes: z.number().int().positive(),
  geometry: z.string().min(1),
  steps: z.array(RouteStepSchema),
});

export const TransitModeSchema = z.enum(['transit', 'uber', 'walk']);

export const TransitToNextSchema = z
  .object({
    distanceKm: z.number().nonnegative(),
    durationMinutes: z.number().int().positive(),
    recommendedMode: TransitModeSchema,
    geometrySource: z.enum(['street', 'straight']),
    departsAt: z.string().regex(CLOCK_TIME),
    publicTransit: PublicTransitSchema.optional(),
    rideHailing: RideHailingSchema.optional(),
    walking: WalkingSchema.optional(),
  })
  .refine(
    (leg) =>
      ({ transit: leg.publicTransit, uber: leg.rideHailing, walk: leg.walking })[leg.recommendedMode] !== undefined,
    { message: 'O modo recomendado precisa dos detalhes da opção correspondente.' }
  );

export const MealSchema = z.object({
  type: z.enum(['breakfast', 'lunch', 'dinner']),
  cuisine: z.string().min(1),
  mustTry: z.string(),
  priceRange: PriceRangeSchema,
});

export const PlaceImageSchema = z.object({
  url: z.string().url(),
  credit: z.string().min(1),
  sourceUrl: z.string().url(),
});

export const ActivitySchema = z
  .object({
    id: z.string().min(1),
    kind: z.enum(['visit', 'meal']),
    title: z.string().min(1),
    description: z.string(),
    location: z.string(),
    category: z.string(),
    timeSlot: z.enum(['morning', 'afternoon', 'evening']),
    startTime: z.string().regex(CLOCK_TIME),
    endTime: z.string().regex(CLOCK_TIME),
    durationMinutes: z.number().int().positive(),
    estimatedCostPerPerson: MoneySchema,
    coordinates: CoordinatesSchema,
    coordinatesPrecision: z.enum(['exact', 'approximate']),
    meal: MealSchema.optional(),
    image: PlaceImageSchema.optional(),
    localTip: z.string().optional(),
    sourceCitations: z.array(z.string()),
    transitToNext: TransitToNextSchema.optional(),
  })
  .refine((activity) => activity.kind !== 'meal' || activity.meal !== undefined, {
    message: 'Uma refeição precisa dos detalhes de cozinha e faixa de preço.',
  });

export const DayPlanSchema = z.object({
  dayNumber: z.number().int().positive(),
  date: z.string().min(1),
  isoDate: z.string().regex(ISO_DATE),
  city: z.string().min(1),
  theme: z.string().min(1),
  morning: z.array(ActivitySchema),
  afternoon: z.array(ActivitySchema),
  evening: z.array(ActivitySchema),
  dayCostEstimate: MoneySchema,
});

export const ItinerarySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  destination: z.string().min(1),
  cities: z
    .array(z.object({ name: z.string().min(1), region: z.string(), center: CoordinatesSchema }))
    .min(1),
  dateRange: z.object({
    startDate: z.string().datetime(),
    endDate: z.string().datetime(),
    durationInDays: z.number().int().positive(),
  }),
  budget: z.object({
    amount: z.number().nonnegative(),
    currency: z.string().length(3),
    tier: z.enum(['backpacker', 'moderate', 'luxury']),
  }),
  travelersCount: z.number().int().positive(),
  style: z.object({
    type: z.enum(['cultural', 'gastronomic', 'adventure', 'relax', 'budget', 'luxury', 'family']),
    pace: z.enum(['slow', 'balanced', 'fast']),
  }),
  days: z.array(DayPlanSchema).min(1),
  weatherInfo: z.object({
    destination: z.string(),
    season: z.string(),
    temperatureRange: z.string(),
    temperatureMinC: z.number(),
    temperatureMaxC: z.number(),
    condition: z.string(),
    advice: z.string(),
    rainyProbability: z.string(),
    bestClothing: z.string(),
  }),
  currencyConversion: z.object({
    baseCurrency: z.string().length(3),
    targetCurrency: z.string().length(3),
    exchangeRate: z.number().positive(),
    convertedAmount: z.number().nonnegative(),
    formattedConversion: z.string(),
    practicalTip: z.string(),
  }),
  citations: z.array(
    z.object({
      source: z.string(),
      chunkId: z.string(),
      content: z.string(),
      destination: z.string().optional(),
      relevanceScore: z.number().optional(),
    })
  ),
  estimatedSpend: z.object({
    local: z.array(MoneySchema).min(1),
    inBudgetCurrency: MoneySchema,
  }),
  summary: z.string(),
  createdAt: z.string().datetime(),
});

export type ItineraryDto = z.infer<typeof ItinerarySchema>;
export type ActivityDto = z.infer<typeof ActivitySchema>;
export type TransitToNextDto = z.infer<typeof TransitToNextSchema>;

const toRoutePathDto = (path: RoutePath) => ({
  distanceMeters: path.distanceMeters,
  durationMinutes: path.durationMinutes,
  geometry: path.geometry,
  steps: path.steps.map((step) => ({ ...step })),
});

const toStopDto = (stop: TransitStop) => ({
  name: stop.name,
  coordinates: { lat: stop.coordinates.lat, lng: stop.coordinates.lng },
});

function toPublicTransitDto(transit: PublicTransitOption) {
  return {
    ...transit,
    boardingStop: toStopDto(transit.boardingStop),
    alightingStop: toStopDto(transit.alightingStop),
    intermediateStops: [...transit.intermediateStops],
    walkToStop: toRoutePathDto(transit.walkToStop),
    walkFromStop: toRoutePathDto(transit.walkFromStop),
    fareEstimate: { ...transit.fareEstimate },
  };
}

function toTransitDto(leg: TransitLeg): TransitToNextDto {
  return {
    distanceKm: leg.distanceKm,
    durationMinutes: leg.durationMinutes,
    recommendedMode: leg.recommendedMode,
    geometrySource: leg.geometrySource,
    departsAt: leg.departsAt,
    publicTransit: leg.publicTransit && toPublicTransitDto(leg.publicTransit),
    rideHailing: leg.rideHailing && {
      ...leg.rideHailing,
      estimatedPriceRange: { ...leg.rideHailing.estimatedPriceRange },
    },
    walking: leg.walking && {
      distanceMeters: leg.walking.distanceMeters,
      durationMinutes: leg.walking.durationMinutes,
      geometry: leg.walking.geometry,
      steps: leg.walking.steps.map((step) => ({ ...step })),
    },
  };
}

function toActivityDto(activity: Activity): ActivityDto {
  return {
    id: activity.id,
    kind: activity.kind,
    title: activity.title,
    description: activity.description,
    location: activity.location,
    category: activity.category,
    timeSlot: activity.timeSlot,
    startTime: activity.startTime,
    endTime: activity.endTime,
    durationMinutes: activity.durationMinutes,
    estimatedCostPerPerson: { ...activity.estimatedCostPerPerson },
    coordinates: { lat: activity.coordinates.lat, lng: activity.coordinates.lng },
    coordinatesPrecision: activity.coordinatesPrecision,
    meal: activity.meal && { ...activity.meal, priceRange: { ...activity.meal.priceRange } },
    image: activity.image && { ...activity.image },
    localTip: activity.localTip,
    sourceCitations: [...activity.sourceCitations],
    transitToNext: activity.transitToNext && toTransitDto(activity.transitToNext),
  };
}

function toDayDto(day: DayPlan): ItineraryDto['days'][number] {
  return {
    dayNumber: day.dayNumber,
    date: day.date,
    isoDate: day.isoDate,
    city: day.city,
    theme: day.theme,
    morning: day.morning.map(toActivityDto),
    afternoon: day.afternoon.map(toActivityDto),
    evening: day.evening.map(toActivityDto),
    dayCostEstimate: { ...day.dayCostEstimate },
  };
}

export function toItineraryDto(itinerary: Itinerary): ItineraryDto {
  return ItinerarySchema.parse({
    id: itinerary.id,
    title: itinerary.title,
    destination: itinerary.destination,
    cities: itinerary.cities.map((city) => ({
      name: city.name,
      region: city.region,
      center: { lat: city.center.lat, lng: city.center.lng },
    })),
    dateRange: {
      startDate: itinerary.dateRange.startDate.toISOString(),
      endDate: itinerary.dateRange.endDate.toISOString(),
      durationInDays: itinerary.dateRange.durationInDays,
    },
    budget: {
      amount: itinerary.budget.amount,
      currency: itinerary.budget.currency,
      tier: itinerary.budget.tier,
    },
    travelersCount: itinerary.travelersCount,
    style: { type: itinerary.style.type, pace: itinerary.style.pace },
    days: itinerary.days.map(toDayDto),
    weatherInfo: { ...itinerary.weatherInfo },
    currencyConversion: { ...itinerary.currencyConversion },
    citations: itinerary.citations.map((citation) => ({ ...citation })),
    estimatedSpend: {
      local: itinerary.estimatedSpend.local.map((money) => ({ ...money })),
      inBudgetCurrency: { ...itinerary.estimatedSpend.inBudgetCurrency },
    },
    summary: itinerary.summary,
    createdAt: itinerary.createdAt.toISOString(),
  });
}
