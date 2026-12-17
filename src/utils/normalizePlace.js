function isValidCoordPair(coords) {
  return (
    Array.isArray(coords) &&
    coords.length === 2 &&
    Number.isFinite(coords[0]) &&
    Number.isFinite(coords[1])
  );
}

/**
 * Normalizes a place record from either the FastAPI backend (`CafeResponse`)
 * or local static data (`src/data/places.js`) into a unified frontend shape.
 * Preserves `null` for unavailable metadata without inventing factual fields.
 */
export function normalizePlace(raw) {
  if (!raw || typeof raw !== 'object' || raw.id == null || typeof raw.name !== 'string') {
    return null;
  }

  const rawCategories = Array.isArray(raw.categories)
    ? raw.categories.filter((item) => typeof item === 'string' && item.trim())
    : [];
  const primaryCategory =
    typeof raw.category === 'string' && raw.category.trim()
      ? raw.category.trim()
      : rawCategories[0] ?? 'Cafe';
  const categories =
    rawCategories.length > 0 ? rawCategories : [primaryCategory];

  let coords = null;
  if (isValidCoordPair(raw.coords)) {
    coords = [raw.coords[0], raw.coords[1]];
  } else if (
    typeof raw.latitude === 'number' &&
    typeof raw.longitude === 'number' &&
    Number.isFinite(raw.latitude) &&
    Number.isFinite(raw.longitude)
  ) {
    coords = [raw.latitude, raw.longitude];
  }

  const city =
    typeof raw.city === 'string' && raw.city.trim() ? raw.city.trim() : 'Kanpur';
  const area =
    (typeof raw.area === 'string' && raw.area.trim()) ||
    (typeof raw.address === 'string' && raw.address.trim()) ||
    city;

  const image =
    typeof raw.image === 'string' && raw.image.trim()
      ? raw.image.trim()
      : typeof raw.image_url === 'string' && raw.image_url.trim()
        ? raw.image_url.trim()
        : null;

  const gallery = Array.isArray(raw.gallery)
    ? raw.gallery.filter((url) => typeof url === 'string' && url.trim())
    : [];

  const vibes = Array.isArray(raw.vibes)
    ? raw.vibes.filter((vibe) => typeof vibe === 'string' && vibe.trim())
    : [];

  const rawAmenities = raw.amenities;
  const amenities =
    rawAmenities && typeof rawAmenities === 'object' && !Array.isArray(rawAmenities)
      ? rawAmenities
      : null;

  const rating =
    typeof raw.rating === 'number' && Number.isFinite(raw.rating)
      ? raw.rating
      : null;

  const priceRange =
    typeof raw.priceRange === 'string' && raw.priceRange.trim()
      ? raw.priceRange.trim()
      : typeof raw.price_range === 'string' && raw.price_range.trim()
        ? raw.price_range.trim()
        : null;

  const openingHours =
    typeof raw.openingHours === 'string' && raw.openingHours.trim()
      ? raw.openingHours.trim()
      : typeof raw.opening_hours === 'string' && raw.opening_hours.trim()
        ? raw.opening_hours.trim()
        : null;

  return {
    id: raw.id,
    slug: typeof raw.slug === 'string' && raw.slug.trim() ? raw.slug.trim() : null,
    name: raw.name.trim(),
    city,
    area,
    category: primaryCategory,
    categories,
    vibes,
    tag: typeof raw.tag === 'string' && raw.tag.trim() ? raw.tag.trim() : null,
    coords,
    description: typeof raw.description === 'string' ? raw.description : '',
    image,
    gallery,
    rating,
    priceRange,
    openingHours,
    amenities,
    isVerified: Boolean(raw.isVerified ?? raw.is_verified),
  };
}
