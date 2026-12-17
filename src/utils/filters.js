import { distanceKm } from './distance';

/**
 * Filters places across city, search keywords, category, vibes, amenities,
 * rating tier, saved-only toggle, and optional collection membership.
 */
export function filterPlaces(
  places,
  filters,
  savedIds = filters?.savedIds ?? [],
  collectionPlaceIds = null,
) {
  if (!Array.isArray(places)) return [];

  const {
    query = '',
    city = 'All',
    category = 'All',
    vibes = [],
    amenities = [],
    minRating = 'all',
    savedOnly = false,
  } = filters || {};

  const q = String(query ?? '').toLowerCase().trim();
  const safeSavedIds = Array.isArray(savedIds) ? savedIds : [];
  const selectedVibes = Array.isArray(vibes) ? vibes : [];
  const selectedAmenities = Array.isArray(amenities) ? amenities : [];
  const hasCollectionFilter = Array.isArray(collectionPlaceIds);

  return places.filter((place) => {
    if (!place) return false;

    const placeCity = place.city || 'Kanpur';
    const matchesCity = city === 'All' || placeCity === city;

    const tagList = [
      place.tag,
      ...(Array.isArray(place.vibes) ? place.vibes : []),
      ...(Array.isArray(place.tags) ? place.tags : [place.tags]),
      ...(Array.isArray(place.categories) ? place.categories : []),
    ];
    const searchableFields = [
      place.name,
      place.area,
      place.city,
      place.category,
      place.description,
      ...tagList,
    ];
    const matchesSearch =
      !q ||
      searchableFields.some(
        (value) => typeof value === 'string' && value.toLowerCase().includes(q),
      );

    const categoryTarget = String(category ?? '').trim().toLowerCase();
    const placeCategories = [
      place.category,
      ...(Array.isArray(place.categories) ? place.categories : []),
    ];
    const matchesCategory =
      category === 'All' ||
      placeCategories.some(
        (item) => typeof item === 'string' && item.trim().toLowerCase() === categoryTarget,
      );

    const placeVibes = Array.isArray(place.vibes) ? place.vibes : [];
    const matchesVibes =
      selectedVibes.length === 0 ||
      selectedVibes.every((vibe) => placeVibes.includes(vibe));

    const matchesAmenities =
      selectedAmenities.length === 0 ||
      selectedAmenities.every((amenityKey) => place.amenities?.[amenityKey] === true);

    let matchesRating = true;
    if (minRating === 'new') {
      matchesRating = place.rating == null;
    } else if (minRating !== 'all') {
      const threshold = Number(minRating);
      if (Number.isFinite(threshold)) {
        matchesRating = typeof place.rating === 'number' && place.rating >= threshold;
      }
    }

    const matchesSaved = !savedOnly || safeSavedIds.includes(place.id);
    const matchesCollection =
      !hasCollectionFilter || collectionPlaceIds.includes(place.id);

    return (
      matchesCity &&
      matchesSearch &&
      matchesCategory &&
      matchesVibes &&
      matchesAmenities &&
      matchesRating &&
      matchesSaved &&
      matchesCollection
    );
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
