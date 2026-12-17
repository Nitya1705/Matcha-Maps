import { useState } from 'react';
import {
  amenityOptions,
  categories as defaultCategories,
  cities as defaultCities,
  ratingOptions,
  sortOptions,
  vibeOptions,
} from '../data/places';

const locationMessages = {
  loading: 'Finding you…',
  granted: 'Showing distances from where you are right now.',
  denied: 'Location is blocked for this site. Allow it in your browser settings, then try again.',
  timeout: 'Location request timed out. Please try again.',
  unavailable: "Couldn't get your location. Check your connection or GPS and try again.",
  unsupported: "This browser can't share location, so sorting by distance isn't available.",
};

export default function DiscoveryFilters({
  filters,
  cities = defaultCities,
  categories = defaultCategories,
  sortBy,
  locationStatus,
  activeCollection,
  onUpdateFilters,
  onToggleVibe,
  onToggleAmenity,
  onSortChange,
  onClearCollection,
  onResetFilters,
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const locationMessage = locationMessages[locationStatus];

  const advancedCount =
    filters.vibes.length +
    filters.amenities.length +
    (filters.minRating !== 'all' ? 1 : 0);

  const hasAnyActiveFilter =
    filters.query.trim().length > 0 ||
    filters.city !== 'Kanpur' ||
    filters.category !== 'All' ||
    filters.vibes.length > 0 ||
    filters.amenities.length > 0 ||
    filters.minRating !== 'all' ||
    filters.savedOnly ||
    Boolean(activeCollection);

  return (
    <div className="discovery-controls">
      <div className="discovery-top-row">
        <div className="city-selector-group" role="group" aria-label="Select city">
          <label htmlFor="city-selector" className="city-label">
            City
          </label>
          <select
            id="city-selector"
            className="city-select"
            value={filters.city}
            onChange={(event) => onUpdateFilters({ city: event.target.value })}
          >
            {cities.map((city) => (
              <option key={city.value} value={city.value}>
                {city.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mood-chips" role="group" aria-label="Filter by category">
          {categories.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`mood-chip ${filters.category === item.value ? 'active' : ''}`}
              onClick={() => onUpdateFilters({ category: item.value })}
              aria-pressed={filters.category === item.value}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`mood-chip filters-toggle-btn ${showAdvanced || advancedCount > 0 ? 'has-active' : ''}`}
          onClick={() => setShowAdvanced((open) => !open)}
          aria-expanded={showAdvanced}
        >
          Filters{advancedCount > 0 ? ` (${advancedCount})` : ''}{' '}
          <span aria-hidden="true">{showAdvanced ? '−' : '+'}</span>
        </button>
      </div>

      {showAdvanced && (
        <div className="advanced-filters-panel">
          <div className="filter-group">
            <span className="filter-group-label">Vibes</span>
            <div className="filter-pill-row" role="group" aria-label="Filter by vibe">
              {vibeOptions.map((vibe) => {
                const active = filters.vibes.includes(vibe);
                return (
                  <button
                    key={vibe}
                    type="button"
                    className={`filter-pill ${active ? 'active' : ''}`}
                    onClick={() => onToggleVibe(vibe)}
                    aria-pressed={active}
                  >
                    {vibe}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-group">
            <span className="filter-group-label">
              Amenities <small>(where verified)</small>
            </span>
            <div className="filter-pill-row" role="group" aria-label="Filter by amenities">
              {amenityOptions.map((amenity) => {
                const active = filters.amenities.includes(amenity.key);
                return (
                  <button
                    key={amenity.key}
                    type="button"
                    className={`filter-pill ${active ? 'active' : ''}`}
                    onClick={() => onToggleAmenity(amenity.key)}
                    aria-pressed={active}
                  >
                    {amenity.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-group">
            <span className="filter-group-label">Rating</span>
            <div className="filter-pill-row" role="group" aria-label="Filter by rating">
              {ratingOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`filter-pill ${filters.minRating === option.value ? 'active' : ''}`}
                  onClick={() => onUpdateFilters({ minRating: option.value })}
                  aria-pressed={filters.minRating === option.value}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="sort-row" role="group" aria-label="Sort places">
        <span className="sort-label">Sort by</span>
        {sortOptions.map((option) => (
          <button
            key={option.value}
            type="button"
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
              locationStatus === 'denied' ||
              locationStatus === 'unavailable' ||
              locationStatus === 'timeout'
                ? 'error'
                : ''
            }`}
            role="status"
          >
            {locationMessage}
          </span>
        )}
      </div>

      {hasAnyActiveFilter && (
        <div className="active-filters-bar" role="region" aria-label="Active filters">
          <span className="active-filters-label">Active:</span>

          {filters.city !== 'Kanpur' && (
            <button
              type="button"
              className="active-filter-chip"
              onClick={() => onUpdateFilters({ city: 'Kanpur' })}
            >
              City: {filters.city === 'All' ? 'All cities' : filters.city} ×
            </button>
          )}

          {filters.query.trim() && (
            <button
              type="button"
              className="active-filter-chip"
              onClick={() => onUpdateFilters({ query: '' })}
            >
              Search: “{filters.query.trim()}” ×
            </button>
          )}

          {filters.category !== 'All' && (
            <button
              type="button"
              className="active-filter-chip"
              onClick={() => onUpdateFilters({ category: 'All' })}
            >
              Category: {filters.category} ×
            </button>
          )}

          {filters.vibes.map((vibe) => (
            <button
              key={vibe}
              type="button"
              className="active-filter-chip"
              onClick={() => onToggleVibe(vibe)}
            >
              Vibe: {vibe} ×
            </button>
          ))}

          {filters.amenities.map((key) => {
            const label = amenityOptions.find((a) => a.key === key)?.label || key;
            return (
              <button
                key={key}
                type="button"
                className="active-filter-chip"
                onClick={() => onToggleAmenity(key)}
              >
                {label} ×
              </button>
            );
          })}

          {filters.minRating !== 'all' && (
            <button
              type="button"
              className="active-filter-chip"
              onClick={() => onUpdateFilters({ minRating: 'all' })}
            >
              Rating:{' '}
              {ratingOptions.find((r) => r.value === filters.minRating)?.label || filters.minRating}{' '}
              ×
            </button>
          )}

          {filters.savedOnly && (
            <button
              type="button"
              className="active-filter-chip"
              onClick={() => onUpdateFilters({ savedOnly: false })}
            >
              Saved only ×
            </button>
          )}

          {activeCollection && (
            <button
              type="button"
              className="active-filter-chip"
              onClick={onClearCollection}
            >
              Board: {activeCollection.name} ×
            </button>
          )}

          <button type="button" className="search-reset-btn" onClick={onResetFilters}>
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
