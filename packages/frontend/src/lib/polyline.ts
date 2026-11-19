export type LatLngPair = [lat: number, lng: number];

export function decodePolyline(encoded: string, precision = 5): LatLngPair[] {
  const factor = 10 ** precision;
  const points: LatLngPair[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    let result = 0;
    let shift = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lat += result & 1 ? ~(result >> 1) : result >> 1;

    result = 0;
    shift = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lng += result & 1 ? ~(result >> 1) : result >> 1;

    points.push([lat / factor, lng / factor]);
  }
  return points;
}

const cache = new Map<string, LatLngPair[]>();

export function cachedDecode(encoded: string): LatLngPair[] {
  const cached = cache.get(encoded);
  if (cached) return cached;
  const decoded = decodePolyline(encoded);
  cache.set(encoded, decoded);
  return decoded;
}
