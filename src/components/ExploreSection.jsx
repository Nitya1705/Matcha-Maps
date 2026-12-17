import PlaceCard from './PlaceCard';
import DiscoveryFilters from './DiscoveryFilters';

const SKELETON_RATIOS = ['4 / 5', '3 / 4', '1 / 1', '5 / 4', '4 / 5', '3 / 4'];

export default function ExploreSection({
  places,
  allPlacesCount,
  cityPlaceCount,
  cities,
  categories,
  dataStatus,
  dataSource,
  dataError,
  onRetryData,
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
  const isLoading = dataStatus === 'loading';
  const isEmptyDatabase = !isLoading && dataSource === 'api' && allPlacesCount === 0;
  const isEmptyCity = !isEmptyDatabase && cityPlaceCount === 0 && filters.city !== 'All';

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
          {isLoading
            ? 'Loading spots…'
            : `${places.length} ${filters.savedOnly ? 'saved' : 'little'} ${
                places.length === 1 ? 'find' : 'finds'
              } ♡`}
        </span>
      </div>

      {dataSource === 'local' && dataStatus === 'fallback' && (
        <div className="data-source-banner" role="status">
          <span>
            Showing offline guide data{dataError ? ` (${dataError})` : ''}.
          </span>
          <button type="button" className="data-retry-btn" onClick={onRetryData}>
            Retry API
          </button>
        </div>
      )}

      <DiscoveryFilters
        filters={filters}
        cities={cities}
        categories={categories}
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

      {isLoading ? (
        <div className="places-grid" aria-busy="true" aria-label="Loading places">
          {SKELETON_RATIOS.map((ratio, idx) => (
            <div key={idx} className="place-card place-card-skeleton" aria-hidden="true">
              <div className="skeleton-image" style={{ aspectRatio: ratio }} />
              <div className="skeleton-body">
                <span className="skeleton-line short" />
                <span className="skeleton-line title" />
                <span className="skeleton-line" />
              </div>
            </div>
          ))}
        </div>
      ) : (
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
                {isEmptyDatabase
                  ? 'No places returned by API'
                  : isEmptyCity
                    ? `No places in ${filters.city} yet`
                    : 'No places found'}
              </p>
              <p className="no-results-copy">
                {isEmptyDatabase
                  ? 'Connected to the backend, but no cafe records were found in the database yet.'
                  : isEmptyCity
                    ? `We haven’t verified curated spots for ${filters.city} yet. Switch back to Kanpur to explore available places.`
                    : activeCollection
                      ? `“${activeCollection.name}” has no matching spots with your current filters.`
                      : filters.savedOnly && !trimmedQuery
                        ? 'Nothing saved yet. Tap the ♡ on a spot to keep it here.'
                        : trimmedQuery
                          ? `We couldn’t find any spots matching “${trimmedQuery}”.`
                          : 'No spots match this combination of filters.'}
              </p>
              {isEmptyDatabase ? (
                <button type="button" className="search-reset-btn" onClick={onRetryData}>
                  Refresh
                </button>
              ) : (
                <button type="button" className="search-reset-btn" onClick={onResetFilters}>
                  {isEmptyCity ? 'Explore Kanpur' : 'Clear all filters'}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
