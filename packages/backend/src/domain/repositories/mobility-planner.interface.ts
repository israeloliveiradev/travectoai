import { TransitLeg, TransitMode } from '../entities/transit-leg.entity.js';
import { CurrencyCode } from '../types/common.types.js';
import { GeoCoordinates } from '../value-objects/geo-coordinates.vo.js';

export interface MobilityStop {
  readonly name: string;
  readonly coordinates: GeoCoordinates;
}

export type MobilityPreference = 'comfort' | 'balanced' | 'savings';

export interface MobilityRequest {
  readonly origin: MobilityStop;
  readonly destination: MobilityStop;
  readonly transitNetworkId: string | null;
  readonly localCurrency: CurrencyCode;
  readonly preference: MobilityPreference;
  readonly departsAt: string;
  readonly preferredMode?: TransitMode;
}

export interface IMobilityPlanner {
  planLeg(request: MobilityRequest): TransitLeg | null;
}
