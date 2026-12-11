const EARTH_RADIUS_KM = 6371;
const toRad = (deg) => (deg * Math.PI) / 180;

const isValidCoords = (coords) =>
  Array.isArray(coords) &&
  coords.length === 2 &&
  Number.isFinite(coords[0]) &&
  Number.isFinite(coords[1]);

/** Great-circle distance in km between two [lat, lng] pairs (haversine). */
export function distanceKm(from, to) {
  if (!isValidCoords(from) || !isValidCoords(to)) return null;
  const [lat1, lng1] = from;
  const [lat2, lng2] = to;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** 0.03 -> "< 50 m away", 0.4 -> "400 m away", 1.24 -> "1.2 km away", 38 -> "38 km away". */
export function formatDistance(km) {
  if (km == null || !Number.isFinite(km) || km < 0) return '';
  if (km < 0.05) return '< 50 m away';

  const roundedMeters = Math.round(km * 10) * 100;
  if (roundedMeters < 1000) return `${roundedMeters} m away`;

  const displayKm = km < 1 ? 1 : km;
  if (Math.round(displayKm * 10) / 10 < 10) return `${displayKm.toFixed(1)} km away`;
  return `${Math.round(displayKm)} km away`;
}
