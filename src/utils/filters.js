import { distanceKm } from './distance';

/** Search + category + saved-only. */
export function filterPlaces(places, filters, savedIds = filters?.savedIds ?? []) {
  const { query = '', category = 'All', savedOnly = false } = filters || {};
  const q = (query ?? '').toLowerCase().trim();

  return places.filter((place) => {
    const matchesSearch =
      !q ||
      [place.name, place.area, place.category, place.description, place.tag].some(
        (value) => value.toLowerCase().includes(q),
      );
    const matchesCategory = category === 'All' || place.category === category;
    const matchesSaved = !savedOnly || savedIds.includes(place.id);

    return matchesSearch && matchesCategory && matchesSaved;
  });
}

/**
 * Adds `distance` (km, or null) to every place and sorts.
 * 'curated' keeps the original order; unrated places always sink in 'rating'.
 */
export function sortPlaces(places, sortBy, userPosition) {
  const withDistance = places.map((place) => ({
    ...place,
    distance: userPosition ? distanceKm(userPosition, place.coords) : null,
  }));

  if (sortBy === 'rating') {
    return [...withDistance].sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  }
  if (sortBy === 'distance' && userPosition) {
    return [...withDistance].sort((a, b) => a.distance - b.distance);
  }
  return withDistance;
}
