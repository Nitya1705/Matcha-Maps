/** Opens turn-by-turn directions in Google Maps (app on phones, web on desktop). */
export function directionsUrl([lat, lng]) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}
