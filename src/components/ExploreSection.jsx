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
  query = '',
  savedOnly,
  category,
  onCategoryChange,
  onClearSearch,
  onResetFilters,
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
  const trimmedQuery = query.trim();

  return (
    <section className="explore-section" id="explore">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            {savedOnly ? 'YOUR SAVED COLLECTION' : 'CONSIDER THIS YOUR SIGN'}
          </span>
          <h2>{savedOnly ? 'Places you saved.' : 'Spots worth the outfit.'}</h2>
        </div>
        <span className="results-count" aria-live="polite">
          {places.length} {savedOnly ? 'saved' : 'little'}{' '}
          {places.length === 1 ? 'find' : 'finds'} ♡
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

      {trimmedQuery && (
        <div className="search-active-bar" role="status">
          <span>
            Showing results for <strong>“{trimmedQuery}”</strong>
          </span>
          <button type="button" className="search-reset-btn" onClick={onClearSearch}>
            Clear search ×
          </button>
        </div>
      )}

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
          <div className="no-results" role="status">
            <p className="no-results-title">No places found</p>
            <p className="no-results-copy">
              {savedOnly && !trimmedQuery
                ? 'Nothing saved yet. Tap the ♡ on a spot to keep it here.'
                : trimmedQuery
                  ? `We couldn’t find any spots matching “${trimmedQuery}”.`
                  : 'No spots match this category right now.'}
            </p>
            {(trimmedQuery || category !== 'All' || savedOnly) && (
              <button type="button" className="search-reset-btn" onClick={onResetFilters}>
                Show all places
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
