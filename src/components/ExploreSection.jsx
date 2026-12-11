import PlaceCard from './PlaceCard';
import DiscoveryFilters from './DiscoveryFilters';

export default function ExploreSection({
  places,
  cityPlaceCount,
  filters,
  sortBy,
  locationStatus,
  selectedId,
  savedIds,
  collections,
  activeCollection,
  onUpdateFilters,
  onToggleVibe,
  onToggleAmenity,
  onSortChange,
  onClearCollection,
  onResetFilters,
  onSelect,
  onToggleSave,
  onShowOnMap,
  onOpenCollect,
}) {
  const trimmedQuery = filters.query.trim();
  const isEmptyCity = cityPlaceCount === 0 && filters.city !== 'All';

  return (
    <section className="explore-section" id="explore">
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            {activeCollection
              ? 'CURATED BOARD'
              : filters.savedOnly
                ? 'YOUR SAVED COLLECTION'
                : `EXPLORING · ${filters.city === 'All' ? 'ALL CITIES' : filters.city.toUpperCase()}`}
          </span>
          <h2>
            {activeCollection
              ? activeCollection.name
              : filters.savedOnly
                ? 'Places you saved.'
                : 'Spots worth the outfit.'}
          </h2>
        </div>
        <span className="results-count" aria-live="polite">
          {places.length} {filters.savedOnly ? 'saved' : 'little'}{' '}
          {places.length === 1 ? 'find' : 'finds'} ♡
        </span>
      </div>

      <DiscoveryFilters
        filters={filters}
        sortBy={sortBy}
        locationStatus={locationStatus}
        activeCollection={activeCollection}
        onUpdateFilters={onUpdateFilters}
        onToggleVibe={onToggleVibe}
        onToggleAmenity={onToggleAmenity}
        onSortChange={onSortChange}
        onClearCollection={onClearCollection}
        onResetFilters={onResetFilters}
      />

      <div className="places-grid">
        {places.length > 0 ? (
          places.map((place, index) => {
            const inCollectionsCount = collections.filter((collection) =>
              collection.placeIds.includes(place.id),
            ).length;

            return (
              <PlaceCard
                key={place.id}
                place={place}
                index={index}
                selected={selectedId === place.id}
                saved={savedIds.includes(place.id)}
                inCollectionsCount={inCollectionsCount}
                onSelect={onSelect}
                onToggleSave={onToggleSave}
                onShowOnMap={onShowOnMap}
                onOpenCollect={onOpenCollect}
              />
            );
          })
        ) : (
          <div className="no-results" role="status">
            <p className="no-results-title">
              {isEmptyCity ? `No places in ${filters.city} yet` : 'No places found'}
            </p>
            <p className="no-results-copy">
              {isEmptyCity
                ? `We haven’t verified curated spots for ${filters.city} yet. Switch back to Kanpur to explore available places.`
                : activeCollection
                  ? `“${activeCollection.name}” has no matching spots with your current filters.`
                  : filters.savedOnly && !trimmedQuery
                    ? 'Nothing saved yet. Tap the ♡ on a spot to keep it here.'
                    : trimmedQuery
                      ? `We couldn’t find any spots matching “${trimmedQuery}”.`
                      : 'No spots match this combination of filters.'}
            </p>
            <button type="button" className="search-reset-btn" onClick={onResetFilters}>
              {isEmptyCity ? 'Explore Kanpur' : 'Clear all filters'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
