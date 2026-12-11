import { useMemo, useRef, useState } from 'react';
import './App.css';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import VibeGrid from './components/VibeGrid';
import ExploreSection from './components/ExploreSection';
import MapSection from './components/MapSection';
import Footer from './components/Footer';

import { places } from './data/places';
import { useSavedPlaces } from './hooks/useSavedPlaces';
import { useGeolocation } from './hooks/useGeolocation';
import { filterPlaces, sortPlaces } from './utils/filters';
import { revealCard, scrollToSection } from './utils/scroll';

export default function App() {
  const [filters, setFilters] = useState({
    query: '',
    category: 'All',
    savedOnly: false,
  });
  const [sortBy, setSortBy] = useState('curated');
  // `nonce` bumps on every selection so the map re-centres even when the same place is picked twice.
  const [selection, setSelection] = useState({ id: null, nonce: 0 });

  function updateFilters(patch) {
    setFilters((previous) => ({
      ...previous,
      ...(typeof patch === 'function' ? patch(previous) : patch),
    }));
  }

  const { savedIds, toggleSaved } = useSavedPlaces();
  const geo = useGeolocation();
  const markerRefs = useRef({});

  // "Nearest" only counts as active while we're locating or have a position;
  // if location was denied, fall back to the curated order.
  const activeSort =
    sortBy === 'distance' && geo.status !== 'granted' && geo.status !== 'loading'
      ? 'curated'
      : sortBy;

  const visiblePlaces = useMemo(() => {
    const filtered = filterPlaces(places, filters, savedIds);
    return sortPlaces(filtered, activeSort, geo.position);
  }, [filters, savedIds, activeSort, geo.position]);

  // Derived, so a selection that gets filtered out can never leave a stale highlight.
  const selectedPlace = visiblePlaces.find((place) => place.id === selection.id) ?? null;
  const focus = selectedPlace
    ? { id: selectedPlace.id, coords: selectedPlace.coords, nonce: selection.nonce }
    : null;

  function selectPlace(place) {
    setSelection((previous) => ({ id: place.id, nonce: previous.nonce + 1 }));
  }

  function showOnMap(place) {
    selectPlace(place);
    scrollToSection('map');
  }

  function toggleSavedFilter() {
    updateFilters((previous) => ({ savedOnly: !previous.savedOnly }));
    scrollToSection('explore');
  }

  function changeSort(value) {
    setSortBy(value);
    if (value === 'distance' && geo.status !== 'granted' && geo.status !== 'loading') {
      geo.locate();
    }
  }

  function pickVibe(vibe) {
    updateFilters({
      category: vibe.category,
      savedOnly: false,
      ...(vibe.category === 'All' ? { query: '' } : {}),
    });
    scrollToSection('explore');
  }

  return (
    <div className="app-container">
      <Navbar
        savedCount={savedIds.length}
        savedOnly={filters.savedOnly}
        onToggleSaved={toggleSavedFilter}
      />

      <Hero
        query={filters.query}
        resultCount={visiblePlaces.length}
        onQueryChange={(query) => updateFilters({ query })}
        onSearchSubmit={() => scrollToSection('explore')}
      />

      <main>
        <VibeGrid onPickVibe={pickVibe} />

        <ExploreSection
          places={visiblePlaces}
          query={filters.query}
          savedOnly={filters.savedOnly}
          category={filters.category}
          onCategoryChange={(category) => updateFilters({ category })}
          onClearSearch={() => updateFilters({ query: '' })}
          onResetFilters={() =>
            updateFilters({ query: '', category: 'All', savedOnly: false })
          }
          sortBy={activeSort}
          onSortChange={changeSort}
          locationStatus={geo.status}
          selectedId={selectedPlace?.id ?? null}
          savedIds={savedIds}
          onSelect={selectPlace}
          onToggleSave={toggleSaved}
          onShowOnMap={showOnMap}
        />

        <MapSection
          places={visiblePlaces}
          selectedId={selectedPlace?.id ?? null}
          focus={focus}
          userPosition={geo.position}
          markerRefs={markerRefs}
          onMarkerClick={selectPlace}
          onShowInList={(place) => revealCard(place.id)}
        />
      </main>

      <Footer />
    </div>
  );
}
