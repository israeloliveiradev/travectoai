const EARTH_RADIUS_KM = 6371;

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;
const toDegrees = (radians: number): number => (radians * 180) / Math.PI;

export interface GeoCoordinatesProps {
  lat: number;
  lng: number;
}

export class GeoCoordinates {
  readonly lat: number;
  readonly lng: number;

  constructor(props: GeoCoordinatesProps) {
    if (!Number.isFinite(props.lat) || props.lat < -90 || props.lat > 90) {
      throw new Error(`Latitude inválida: ${props.lat}. Use um valor entre -90 e 90.`);
    }
    if (!Number.isFinite(props.lng) || props.lng < -180 || props.lng > 180) {
      throw new Error(`Longitude inválida: ${props.lng}. Use um valor entre -180 e 180.`);
    }
    this.lat = Number(props.lat.toFixed(6));
    this.lng = Number(props.lng.toFixed(6));
  }

  static of(lat: number, lng: number): GeoCoordinates {
    return new GeoCoordinates({ lat, lng });
  }

  distanceKmTo(other: GeoCoordinates): number {
    const deltaLat = toRadians(other.lat - this.lat);
    const deltaLng = toRadians(other.lng - this.lng);
    const haversine =
      Math.sin(deltaLat / 2) ** 2 +
      Math.cos(toRadians(this.lat)) * Math.cos(toRadians(other.lat)) * Math.sin(deltaLng / 2) ** 2;
    return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(haversine)));
  }

  offsetBy(bearingDegrees: number, distanceKm: number): GeoCoordinates {
    const angularDistance = distanceKm / EARTH_RADIUS_KM;
    const bearing = toRadians(bearingDegrees);
    const originLat = toRadians(this.lat);
    const originLng = toRadians(this.lng);

    const targetLat = Math.asin(
      Math.sin(originLat) * Math.cos(angularDistance) +
        Math.cos(originLat) * Math.sin(angularDistance) * Math.cos(bearing)
    );
    const targetLng =
      originLng +
      Math.atan2(
        Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(originLat),
        Math.cos(angularDistance) - Math.sin(originLat) * Math.sin(targetLat)
      );

    const normalizedLng = ((toDegrees(targetLng) + 540) % 360) - 180;
    return GeoCoordinates.of(toDegrees(targetLat), normalizedLng);
  }
}
