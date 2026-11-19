import { MoneyAmount, PriceRange } from '../types/common.types.js';
import { GeoCoordinates } from '../value-objects/geo-coordinates.vo.js';

export type TransitMode = 'transit' | 'uber' | 'walk';

export type TransitVehicle = 'metro' | 'rapid_bus' | 'bus' | 'tram' | 'train';

export type GeometrySource = 'street' | 'straight';

export type EncodedPolyline = string;

export interface RouteStep {
  readonly instruction: string;
  readonly distanceMeters: number;
}

export interface RoutePath {
  readonly distanceMeters: number;
  readonly durationMinutes: number;
  readonly geometry: EncodedPolyline;
  readonly steps: readonly RouteStep[];
}

export interface TransitStop {
  readonly name: string;
  readonly coordinates: GeoCoordinates;
}

export interface PublicTransitOption {
  readonly lineName: string;
  readonly lineCode: string;
  readonly lineColor: string;
  readonly operator: string;
  readonly vehicle: TransitVehicle;
  readonly direction: string;
  readonly headwayMinutes: number;
  readonly boardingStop: TransitStop;
  readonly alightingStop: TransitStop;
  readonly intermediateStops: readonly string[];
  readonly stopCount: number;
  readonly walkToStop: RoutePath;
  readonly waitMinutes: number;
  readonly rideMinutes: number;
  readonly rideGeometry: EncodedPolyline;
  readonly walkFromStop: RoutePath;
  readonly durationMinutes: number;
  readonly fareEstimate: MoneyAmount;
  readonly paymentTip: string;
}

export interface RideHailingOption {
  readonly serviceName: string;
  readonly estimatedPriceRange: PriceRange;
  readonly durationMinutes: number;
  readonly distanceKm: number;
  readonly geometry: EncodedPolyline;
}

export interface WalkingOption {
  readonly distanceMeters: number;
  readonly durationMinutes: number;
  readonly geometry: EncodedPolyline;
  readonly steps: readonly RouteStep[];
}

export interface TransitLegProps {
  distanceKm: number;
  durationMinutes: number;
  recommendedMode: TransitMode;
  geometrySource: GeometrySource;
  departsAt: string;
  publicTransit?: PublicTransitOption;
  rideHailing?: RideHailingOption;
  walking?: WalkingOption;
}

const HEX_COLOR_PATTERN = /^#[0-9A-Fa-f]{6}$/;
const CLOCK_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export class TransitLeg {
  readonly distanceKm: number;
  readonly durationMinutes: number;
  readonly recommendedMode: TransitMode;
  readonly geometrySource: GeometrySource;
  readonly departsAt: string;
  readonly publicTransit?: PublicTransitOption;
  readonly rideHailing?: RideHailingOption;
  readonly walking?: WalkingOption;

  constructor(props: TransitLegProps) {
    if (!Number.isFinite(props.distanceKm) || props.distanceKm < 0) {
      throw new Error('A distância de um trecho não pode ser negativa.');
    }
    if (!Number.isInteger(props.durationMinutes) || props.durationMinutes <= 0) {
      throw new Error('A duração de um trecho deve ser um número inteiro de minutos maior que zero.');
    }
    if (!CLOCK_TIME_PATTERN.test(props.departsAt)) {
      throw new Error(`Horário de saída inválido: "${props.departsAt}". Use o formato HH:mm.`);
    }
    if (props.publicTransit && !HEX_COLOR_PATTERN.test(props.publicTransit.lineColor)) {
      throw new Error(`Cor de linha inválida: ${props.publicTransit.lineColor}. Use o formato #RRGGBB.`);
    }

    const optionByMode: Record<TransitMode, unknown> = {
      transit: props.publicTransit,
      uber: props.rideHailing,
      walk: props.walking,
    };
    if (!optionByMode[props.recommendedMode]) {
      throw new Error(`O modo recomendado "${props.recommendedMode}" precisa dos detalhes da opção correspondente.`);
    }

    this.distanceKm = props.distanceKm;
    this.durationMinutes = props.durationMinutes;
    this.recommendedMode = props.recommendedMode;
    this.geometrySource = props.geometrySource;
    this.departsAt = props.departsAt;
    this.publicTransit = props.publicTransit;
    this.rideHailing = props.rideHailing;
    this.walking = props.walking;
  }

  withDeparture(departsAt: string): TransitLeg {
    return new TransitLeg({ ...this, departsAt });
  }
}
