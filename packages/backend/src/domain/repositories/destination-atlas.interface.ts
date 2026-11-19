import { CurrencyCode } from '../types/common.types.js';
import { GeoCoordinates } from '../value-objects/geo-coordinates.vo.js';

export type DestinationSource = 'curated' | 'gazetteer' | 'geocoder';

export interface DestinationCity {
  readonly name: string;
  readonly region: string;
  readonly center: GeoCoordinates;
  readonly currency: CurrencyCode;
  readonly profileId: string | null;
  readonly source: DestinationSource;
}

export interface ResolvedDestination {
  readonly query: string;
  readonly cities: readonly DestinationCity[];
}

export class DestinationNotFoundError extends Error {
  constructor(readonly destination: string) {
    super(
      `Não encontramos "${destination}" no mapa. Verifique a grafia ou informe cidade e país (ex.: "Porto, Portugal").`
    );
    this.name = 'DestinationNotFoundError';
  }
}

export interface IDestinationAtlas {
  resolve(destination: string): Promise<ResolvedDestination>;
}
