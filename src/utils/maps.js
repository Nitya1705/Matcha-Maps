/** Opens turn-by-turn directions in Google Maps (app on phones, web on desktop). */
export function directionsUrl(coords) {
  if (
    !Array.isArray(coords) ||
    coords.length !== 2 ||
    !Number.isFinite(coords[0]) ||
    !Number.isFinite(coords[1])
  ) {
    return null;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${coords[0]},${coords[1]}`;
}
