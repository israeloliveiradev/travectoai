export type LatLngPair = readonly [lat: number, lng: number];

function encodeValue(value: number): string {
  let shifted = value < 0 ? ~(value << 1) : value << 1;
  let output = '';
  while (shifted >= 0x20) {
    output += String.fromCharCode((0x20 | (shifted & 0x1f)) + 63);
    shifted >>= 5;
  }
  return output + String.fromCharCode(shifted + 63);
}

export function encodePolyline(points: readonly LatLngPair[], precision = 5): string {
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
