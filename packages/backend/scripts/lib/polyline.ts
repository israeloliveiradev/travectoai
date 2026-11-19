export type LatLng = [lat: number, lng: number];

export function decodePolyline(encoded: string, precision = 5): LatLng[] {
  const factor = 10 ** precision;
  const points: LatLng[] = [];
  let index = 0;
  let lat = 0;
  let lng = 0;

  while (index < encoded.length) {
    for (const axis of [0, 1] as const) {
      let result = 0;
      let shift = 0;
      let byte: number;
      do {
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
      const delta = result & 1 ? ~(result >> 1) : result >> 1;
      if (axis === 0) lat += delta;
      else lng += delta;
    }
    points.push([lat / factor, lng / factor]);
  }
  return points;
}

function encodeValue(value: number): string {
  let shifted = value < 0 ? ~(value << 1) : value << 1;
  let output = '';
  while (shifted >= 0x20) {
    output += String.fromCharCode((0x20 | (shifted & 0x1f)) + 63);
    shifted >>= 5;
  }
  return output + String.fromCharCode(shifted + 63);
}

export function encodePolyline(points: readonly LatLng[], precision = 5): string {
  const factor = 10 ** precision;
  let previousLat = 0;
  let previousLng = 0;
  let output = '';
  for (const [lat, lng] of points) {
    const roundedLat = Math.round(lat * factor);
    const roundedLng = Math.round(lng * factor);
    output += encodeValue(roundedLat - previousLat) + encodeValue(roundedLng - previousLng);
    previousLat = roundedLat;
    previousLng = roundedLng;
  }
  return output;
}

const EARTH_RADIUS_M = 6371000;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export function distanceMeters([lat1, lng1]: LatLng, [lat2, lng2]: LatLng): number {
  const deltaLat = toRadians(lat2 - lat1);
  const deltaLng = toRadians(lng2 - lng1);
  const haversine =
    Math.sin(deltaLat / 2) ** 2 + Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(deltaLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(haversine)));
}

export function pathLengthMeters(points: readonly LatLng[]): number {
  let total = 0;
  for (let index = 1; index < points.length; index++) total += distanceMeters(points[index - 1], points[index]);
  return total;
}

function perpendicularDistance(point: LatLng, start: LatLng, end: LatLng): number {
  const scale = Math.cos(toRadians(start[0]));
  const [x, y] = [point[1] * scale, point[0]];
  const [x1, y1] = [start[1] * scale, start[0]];
  const [x2, y2] = [end[1] * scale, end[0]];
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx === 0 && dy === 0) return Math.hypot(x - x1, y - y1) * 111320;
  const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - (x1 + t * dx), y - (y1 + t * dy)) * 111320;
}

export function simplify(points: readonly LatLng[], toleranceMeters = 4): LatLng[] {
  if (points.length <= 2) return [...points];
  let maxDistance = 0;
  let splitIndex = 0;
  for (let index = 1; index < points.length - 1; index++) {
    const distance = perpendicularDistance(points[index], points[0], points[points.length - 1]);
    if (distance > maxDistance) {
      maxDistance = distance;
      splitIndex = index;
    }
  }
  if (maxDistance <= toleranceMeters) return [points[0], points[points.length - 1]];
  const left = simplify(points.slice(0, splitIndex + 1), toleranceMeters);
  const right = simplify(points.slice(splitIndex), toleranceMeters);
  return [...left.slice(0, -1), ...right];
}
