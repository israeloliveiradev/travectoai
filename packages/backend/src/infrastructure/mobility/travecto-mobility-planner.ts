import {
  PublicTransitOption,
  RideHailingOption,
  RoutePath,
  TransitLeg,
  TransitMode,
  WalkingOption,
} from '../../domain/entities/transit-leg.entity.js';
import {
  IMobilityPlanner,
  MobilityPreference,
  MobilityRequest,
} from '../../domain/repositories/mobility-planner.interface.js';
import { CurrencyCode } from '../../domain/types/common.types.js';
import { GeoCoordinates } from '../../domain/value-objects/geo-coordinates.vo.js';
import { CURATED_CITY_PROFILES } from '../geo/curated/index.js';
import { CURATED_ROUTES } from '../geo/curated/generated/curated-routes.generated.js';
import { CityProfile, DistanceBasedFare, RideHailingTariff, coordinateKey } from '../geo/destination-profile.types.js';
import { priceLevelFor } from '../geo/local-price-levels.js';
import { CuratedRouteData, LegRouteData, RoutePathData } from '../geo/route-data.types.js';
import { encodePolyline } from '../geo/polyline.js';

const WALKING_SPEED_KMH = 4.8;
const WALKING_DETOUR_FACTOR = 1.25;
const ROAD_DETOUR_FACTOR = 1.35;
const DEFAULT_WALKABILITY_KM = 1.2;
const WALK_ALTERNATIVE_LIMIT_METERS = 3500;
const RIDE_HAILING_MINIMUM_METERS = 600;
const DEFAULT_CAR_SPEED_KMH = 26;
const SAME_PLACE_METERS = 60;
const PRICE_RANGE_LOW_FACTOR = 0.95;
const PRICE_RANGE_HIGH_FACTOR = 1.2;
const PASSENGER_PICKUP_MINUTES = 4;

const roundToStep = (value: number, step: number): number => Math.max(step, Math.round(value / step) * step);

const fareForDistance = (fare: DistanceBasedFare, rideKm: number): number =>
  rideKm <= fare.includedKm
    ? fare.baseAmount
    : fare.baseAmount + Math.ceil((rideKm - fare.includedKm) / fare.stepKm) * fare.stepAmount;

const toRoutePath = (data: RoutePathData): RoutePath => ({
  distanceMeters: data.distanceMeters,
  durationMinutes: data.durationMinutes,
  geometry: data.geometry,
  steps: data.steps,
});

const straightGeometry = (origin: GeoCoordinates, destination: GeoCoordinates) =>
  encodePolyline([
    [origin.lat, origin.lng],
    [destination.lat, destination.lng],
  ]);

interface LegOptions {
  readonly walking?: WalkingOption;
  readonly rideHailing?: RideHailingOption;
  readonly publicTransit?: PublicTransitOption;
  readonly transitDistanceKm?: number;
  readonly straightKm: number;
}

export class TravectoMobilityPlanner implements IMobilityPlanner {
  constructor(
    private readonly cityProfiles: readonly CityProfile[] = CURATED_CITY_PROFILES,
    private readonly routeData: CuratedRouteData = CURATED_ROUTES
  ) {}

  planLeg(request: MobilityRequest): TransitLeg | null {
    const straightKm = request.origin.coordinates.distanceKmTo(request.destination.coordinates);
    if (straightKm * 1000 < SAME_PLACE_METERS) return null;

    const profile = this.cityProfiles.find((candidate) => candidate.id === request.transitNetworkId);
    const key = `${coordinateKey([request.origin.coordinates.lat, request.origin.coordinates.lng])}>${coordinateKey([
      request.destination.coordinates.lat,
      request.destination.coordinates.lng,
    ])}`;
    const precomputed = this.routeData.legs[key];

    const options = precomputed
      ? this.fromPrecomputed(precomputed, profile, request.localCurrency, straightKm)
      : this.estimate(request, profile, straightKm);

    const walkabilityKm = profile?.walkabilityKm ?? DEFAULT_WALKABILITY_KM;
    const recommendedMode = this.recommendMode(options, walkabilityKm, request.preference, request.preferredMode);

    const durationByMode: Record<TransitMode, number | undefined> = {
      transit: options.publicTransit?.durationMinutes,
      uber: options.rideHailing?.durationMinutes,
      walk: options.walking?.durationMinutes,
    };
    const distanceKmByMode: Record<TransitMode, number | undefined> = {
      transit: options.transitDistanceKm,
      uber: options.rideHailing?.distanceKm,
      walk: options.walking ? options.walking.distanceMeters / 1000 : undefined,
    };

    return new TransitLeg({
      distanceKm: Number((distanceKmByMode[recommendedMode] ?? straightKm).toFixed(1)),
      durationMinutes: durationByMode[recommendedMode] ?? 1,
      recommendedMode,
      geometrySource: precomputed ? 'street' : 'straight',
      departsAt: request.departsAt,
      publicTransit: options.publicTransit,
      rideHailing: options.rideHailing,
      walking: options.walking,
    });
  }

  private fromPrecomputed(
    data: LegRouteData,
    profile: CityProfile | undefined,
    localCurrency: CurrencyCode,
    straightKm: number
  ): LegOptions {
    const walking: WalkingOption | undefined =
      data.walk.distanceMeters <= WALK_ALTERNATIVE_LIMIT_METERS ? toRoutePath(data.walk) : undefined;

    const rideHailing = data.drive
      ? this.rideHailingFor(data.drive.distanceMeters / 1000, data.drive.durationMinutes, data.drive.geometry, profile, localCurrency)
      : undefined;

    let publicTransit: PublicTransitOption | undefined;
    const line = data.transit && profile?.transit.lines[data.transit.lineCode];
    if (data.transit && line && profile) {
      const stopCount = data.transit.intermediateStops.length + 1;
      const waitMinutes = Math.ceil(line.headwayMinutes / 2);
      const rideMinutes = Math.max(2, Math.round(stopCount * line.minutesPerStop));
      const walkToStop = toRoutePath(data.transit.walkToStop);
      const walkFromStop = toRoutePath(data.transit.walkFromStop);
      publicTransit = {
        lineName: line.name,
        lineCode: line.code,
        lineColor: line.color,
        operator: line.operator,
        vehicle: line.vehicle,
        direction: data.transit.towards,
        headwayMinutes: line.headwayMinutes,
        boardingStop: {
          name: data.transit.boardingStop.name,
          coordinates: GeoCoordinates.of(data.transit.boardingStop.lat, data.transit.boardingStop.lng),
        },
        alightingStop: {
          name: data.transit.alightingStop.name,
          coordinates: GeoCoordinates.of(data.transit.alightingStop.lat, data.transit.alightingStop.lng),
        },
        intermediateStops: data.transit.intermediateStops,
        stopCount,
        walkToStop,
        waitMinutes,
        rideMinutes,
        rideGeometry: data.transit.rideGeometry,
        walkFromStop,
        durationMinutes: walkToStop.durationMinutes + waitMinutes + rideMinutes + walkFromStop.durationMinutes,
        fareEstimate: { amount: fareForDistance(line.fare, data.transit.rideDistanceMeters / 1000), currency: profile.currency },
        paymentTip: profile.transit.paymentTip,
      };
    }

    const transitDistanceKm = data.transit
      ? (data.transit.walkToStop.distanceMeters + data.transit.rideDistanceMeters + data.transit.walkFromStop.distanceMeters) / 1000
      : undefined;

    return { walking, rideHailing, publicTransit, transitDistanceKm, straightKm };
  }

  private estimate(request: MobilityRequest, profile: CityProfile | undefined, straightKm: number): LegOptions {
    const geometry = straightGeometry(request.origin.coordinates, request.destination.coordinates);
    const walkingKm = straightKm * WALKING_DETOUR_FACTOR;

    const walking: WalkingOption | undefined =
      walkingKm * 1000 <= WALK_ALTERNATIVE_LIMIT_METERS
        ? {
            distanceMeters: Math.max(50, Math.round((walkingKm * 1000) / 10) * 10),
            durationMinutes: Math.max(1, Math.round((walkingKm / WALKING_SPEED_KMH) * 60)),
            geometry,
            steps: [],
          }
        : undefined;

    const roadKm = straightKm * ROAD_DETOUR_FACTOR;
    const carSpeedKmh = profile?.averageCarSpeedKmh ?? DEFAULT_CAR_SPEED_KMH;
    const rideHailing =
      straightKm * 1000 >= RIDE_HAILING_MINIMUM_METERS
        ? this.rideHailingFor(roadKm, Math.max(3, Math.round((roadKm / carSpeedKmh) * 60)), geometry, profile, request.localCurrency)
        : undefined;

    return { walking, rideHailing, straightKm };
  }

  private rideHailingFor(
    roadKm: number,
    drivingMinutes: number,
    geometry: string,
    profile: CityProfile | undefined,
    localCurrency: CurrencyCode
  ): RideHailingOption | undefined {
    if (roadKm * 1000 < RIDE_HAILING_MINIMUM_METERS) return undefined;

    const priceLevel = priceLevelFor(localCurrency);
    const tariff: RideHailingTariff = profile?.rideHailing ?? priceLevel.rideHailing;
    const currency = profile?.currency ?? priceLevel.currency;
    const fare = Math.max(tariff.minimumFare, tariff.baseFare + tariff.perKm * roadKm + tariff.perMinute * drivingMinutes);

    return {
      serviceName: tariff.serviceName,
      estimatedPriceRange: {
        min: roundToStep(fare * PRICE_RANGE_LOW_FACTOR, tariff.roundTo),
        max: roundToStep(fare * PRICE_RANGE_HIGH_FACTOR, tariff.roundTo),
        currency,
      },
      durationMinutes: drivingMinutes + PASSENGER_PICKUP_MINUTES,
      distanceKm: Number(roadKm.toFixed(1)),
      geometry,
    };
  }

  private recommendMode(
    options: LegOptions,
    walkabilityKm: number,
    preference: MobilityPreference,
    preferredMode: TransitMode | undefined
  ): TransitMode {
    const { straightKm, publicTransit, rideHailing, walking } = options;
    const available: Record<TransitMode, boolean> = {
      transit: Boolean(publicTransit),
      uber: Boolean(rideHailing),
      walk: Boolean(walking),
    };

    if (preferredMode && available[preferredMode]) return preferredMode;
    if (walking && (straightKm < walkabilityKm || !rideHailing)) return 'walk';

    if (publicTransit && preference !== 'comfort') {
      const beatsWalking = !walking || publicTransit.durationMinutes < walking.durationMinutes;
      const reasonableAgainstRide =
        !rideHailing || publicTransit.durationMinutes <= Math.max(30, rideHailing.durationMinutes * 2.5);
      if (beatsWalking && reasonableAgainstRide) return 'transit';
    }

    if (walking && preference === 'savings' && straightKm <= 2) return 'walk';
    if (rideHailing) return 'uber';
    if (publicTransit) return 'transit';
    return 'walk';
  }
}
