export interface DestinationPhoto {
  readonly url: string;
  readonly credit: string;
  readonly sourceUrl: string;
}

export interface CuratedDestinationSummary {
  readonly id: string;
  readonly name: string;
  readonly region: string;
  readonly curatedDays: number;
  readonly highlights: readonly string[];
  readonly transitLegs: number;
  readonly cover?: DestinationPhoto;
}

export interface IDestinationCatalog {
  listCurated(): CuratedDestinationSummary[];
}
