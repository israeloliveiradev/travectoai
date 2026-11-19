export interface RouteStepData {
  readonly instruction: string;
  readonly distanceMeters: number;
}

export interface RoutePathData {
  readonly distanceMeters: number;
  readonly durationMinutes: number;
  readonly geometry: string;
  readonly steps: readonly RouteStepData[];
}

export interface StopData {
  readonly name: string;
  readonly lat: number;
  readonly lng: number;
}

export interface TransitRouteData {
  readonly lineCode: string;
  readonly towards: string;
  readonly boardingStop: StopData;
  readonly alightingStop: StopData;
  readonly intermediateStops: readonly string[];
  readonly rideGeometry: string;
  readonly rideDistanceMeters: number;
  readonly walkToStop: RoutePathData;
  readonly walkFromStop: RoutePathData;
}

export interface LegRouteData {
  readonly walk: RoutePathData;
  readonly drive: RoutePathData | null;
  readonly transit: TransitRouteData | null;
}

export interface PlaceImageData {
  readonly url: string;
  readonly pageTitle: string;
  readonly pageUrl: string;
}

export interface CuratedRouteData {
  readonly legs: Readonly<Record<string, LegRouteData>>;
  readonly images: Readonly<Record<string, PlaceImageData>>;
}
