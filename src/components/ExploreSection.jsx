import PlaceCard from './PlaceCard';
import { categories, sortOptions } from '../data/places';

const locationMessages = {
  loading: 'Finding you…',
  granted: 'Showing distances from where you are right now.',
  denied: 'Location is blocked for this site. Allow it in your browser settings, then try again.',
  unavailable: "Couldn't get your location. Check your connection or GPS and try again.",
  unsupported: "This browser can't share location, so sorting by distance isn't available.",
};

export default function ExploreSection({
  places,
  savedOnly,
  category,
  onCategoryChange,
  sortBy,
  onSortChange,
  locationStatus,
  selectedId,
  savedIds,
  onSelect,
  onToggleSave,
  onShowOnMap,
}) {
  const locationMessage = locationMessages[locationStatus];

  return (
    <section className="explore-section" id="explore">
      <div className="section-heading">
        <div>
          <span className="eyebrow">CONSIDER THIS YOUR SIGN</span>
          <h2>Spots worth the outfit.</h2>
        </div>
        <span className="results-count" aria-live="polite">
          {places.length} little finds ♡
        </span>
      </div>

      <div className="mood-chips" role="group" aria-label="Filter by category">
        {categories.map((item) => (
          <button
            key={item.value}
            className={`mood-chip ${category === item.value ? 'active' : ''}`}
            onClick={() => onCategoryChange(item.value)}
            aria-pressed={category === item.value}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="sort-row" role="group" aria-label="Sort places">
        <span className="sort-label">Sort by</span>
        {sortOptions.map((option) => (
          <button
            key={option.value}
            className={`mood-chip sort-chip ${sortBy === option.value ? 'active' : ''}`}
            onClick={() => onSortChange(option.value)}
            aria-pressed={sortBy === option.value}
            disabled={option.value === 'distance' && locationStatus === 'unsupported'}
          >
            {option.label}
          </button>
        ))}
        {locationMessage && (
          <span
            className={`location-note ${
              locationStatus === 'denied' || locationStatus === 'unavailable' ? 'error' : ''
            }`}
            role="status"
          >
            {locationMessage}
          </span>
        )}
      </div>

      <div className="places-grid">
        {places.length > 0 ? (
          places.map((place, index) => (
            <PlaceCard
              key={place.id}
              place={place}
              index={index}
              selected={selectedId === place.id}
              saved={savedIds.includes(place.id)}
              onSelect={onSelect}
              onToggleSave={onToggleSave}
              onShowOnMap={onShowOnMap}
            />
          ))
        ) : (
          <p className="no-results">
            {savedOnly
              ? 'Nothing saved yet. Tap the ♡ on a spot to keep it here.'
              : 'No matches, babe. Try another vibe ♡'}
          </p>
        )}
      </div>
    </section>
  );
}
