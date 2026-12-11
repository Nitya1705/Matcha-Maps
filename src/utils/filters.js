import { distanceKm } from './distance';

/** Search + category + saved-only (null-safe for partial or API-backed place records). */
export function filterPlaces(places, filters, savedIds = filters?.savedIds ?? []) {
  if (!Array.isArray(places)) return [];
  const { query = '', category = 'All', savedOnly = false } = filters || {};
  const q = String(query ?? '').toLowerCase().trim();
  const safeSavedIds = Array.isArray(savedIds) ? savedIds : [];

  return places.filter((place) => {
    if (!place) return false;
    const tagList = [
      place.tag,
      ...(Array.isArray(place.tags) ? place.tags : [place.tags]),
      ...(Array.isArray(place.categories) ? place.categories : []),
    ];
    const searchableFields = [
      place.name,
      place.area,
      place.category,
      place.description,
      ...tagList,
    ];
    const matchesSearch =
      !q ||
      searchableFields.some(
        (value) => typeof value === 'string' && value.toLowerCase().includes(q),
      );
    const matchesCategory = category === 'All' || place.category === category;
    const matchesSaved = !savedOnly || safeSavedIds.includes(place.id);

    return matchesSearch && matchesCategory && matchesSaved;
  });
}

/**
 * Adds `distance` (km, or null) to every place and sorts.
 * 'curated' keeps the original order; unrated places always sink in 'rating'.
 */
export function sortPlaces(places, sortBy, userPosition) {
  if (!Array.isArray(places)) return [];
  const withDistance = places.map((place) => ({
    ...place,
    distance: userPosition ? distanceKm(userPosition, place.coords) : null,
  }));

  if (sortBy === 'rating') {
    return [...withDistance].sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
  }
  if (sortBy === 'distance' && userPosition) {
    return [...withDistance].sort(
      (a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity),
    );
  }
  return withDistance;
}
