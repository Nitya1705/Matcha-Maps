import { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import VibeGrid from './components/VibeGrid';
import ExploreSection from './components/ExploreSection';
import MapSection from './components/MapSection';
import Footer from './components/Footer';
import PlaceDetailDrawer from './components/PlaceDetailDrawer';
import CollectionsDrawer from './components/CollectionsDrawer';

import { fetchPlaceById } from './api/places';
import { usePlacesData } from './hooks/usePlacesData';
import { useSavedPlaces } from './hooks/useSavedPlaces';
import { useCollections } from './hooks/useCollections';
import { useGeolocation } from './hooks/useGeolocation';
import { distanceKm } from './utils/distance';
import { filterPlaces, sortPlaces } from './utils/filters';
import { revealCard, scrollToSection } from './utils/scroll';

const INITIAL_FILTERS = {
  query: '',
  city: 'Kanpur',
  category: 'All',
  vibes: [],
  amenities: [],
  minRating: 'all',
  savedOnly: false,
};

export default function App() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('curated');
  // `nonce` bumps on every selection so the map re-centres even when the same place is picked twice.
  const [selection, setSelection] = useState({ id: null, nonce: 0 });
  const [detailPlaceId, setDetailPlaceId] = useState(null);
  const [detailOverride, setDetailOverride] = useState(null);
  const [activeCollectionId, setActiveCollectionId] = useState(null);
  const [collectionsModal, setCollectionsModal] = useState({
    open: false,
    targetPlaceId: null,
  });

  const {
    places,
    cities,
    categories,
    status: dataStatus,
    source: dataSource,
    error: dataError,
    retry: retryDataLoad,
  } = usePlacesData();

  function updateFilters(patch) {
    if (patch && typeof patch === 'object' && 'city' in patch) {
      setSelection((previous) => ({ id: null, nonce: previous.nonce }));
    }
    setFilters((previous) => ({
      ...previous,
      ...(typeof patch === 'function' ? patch(previous) : patch),
    }));
  }

  function toggleArrayFilter(field, value) {
    setFilters((previous) => {
      const current = previous[field];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return { ...previous, [field]: next };
    });
  }

  const { savedIds, toggleSaved } = useSavedPlaces();
  const {
    collections,
    createCollection,
    renameCollection,
    deleteCollection,
    removePlaceFromCollection,
    togglePlaceInCollection,
  } = useCollections();
  const geo = useGeolocation();
  const markerRefs = useRef({});

  // Refresh selected place details from GET /api/cafes/{id} when connected to backend.
  useEffect(() => {
    if (detailPlaceId == null || dataSource !== 'api') return undefined;
    const controller = new AbortController();

    fetchPlaceById(detailPlaceId, { signal: controller.signal })
      .then((freshPlace) => {
        if (!controller.signal.aborted) {
          setDetailOverride(freshPlace);
        }
      })
      .catch(() => {
        // Keep the already-loaded place record if detail refresh fails.
      });

    return () => controller.abort();
  }, [detailPlaceId, dataSource]);

  const activeCollection =
    collections.find((collection) => collection.id === activeCollectionId) ?? null;

  const selectedCityConfig =
    cities.find((city) => city.value === filters.city) ?? cities[0];

  const cityPlaceCount = useMemo(() => {
    if (filters.city === 'All') return places.length;
    return places.filter((place) => (place.city || 'Kanpur') === filters.city).length;
  }, [places, filters.city]);

  // "Nearest" only counts as active while we're locating or have a position;
  // if location was denied, fall back to the curated order.
  const activeSort =
    sortBy === 'distance' && geo.status !== 'granted' && geo.status !== 'loading'
      ? 'curated'
      : sortBy;

  const visiblePlaces = useMemo(() => {
    const collectionIds = activeCollection ? activeCollection.placeIds : null;
    const filtered = filterPlaces(places, filters, savedIds, collectionIds);
    return sortPlaces(filtered, activeSort, geo.position);
  }, [places, filters, savedIds, activeCollection, activeSort, geo.position]);

  // Derived, so a selection that gets filtered out can never leave a stale highlight.
  const selectedPlace = visiblePlaces.find((place) => place.id === selection.id) ?? null;
  const focus = selectedPlace
    ? { id: selectedPlace.id, coords: selectedPlace.coords, nonce: selection.nonce }
    : null;

  const detailPlace = useMemo(() => {
    if (detailPlaceId == null) return null;
    const base =
      (detailOverride?.id === detailPlaceId ? detailOverride : null) ||
      visiblePlaces.find((place) => place.id === detailPlaceId) ||
      places.find((place) => place.id === detailPlaceId);
    if (!base) return null;
    return {
      ...base,
      distance:
        base.distance != null
          ? base.distance
          : geo.position
            ? distanceKm(geo.position, base.coords)
            : null,
    };
  }, [detailPlaceId, detailOverride, visiblePlaces, places, geo.position]);

  const targetPlace =
    collectionsModal.targetPlaceId != null
      ? places.find((place) => place.id === collectionsModal.targetPlaceId) ?? null
      : null;

  function openPlaceDetail(place) {
    setSelection((previous) => ({ id: place.id, nonce: previous.nonce + 1 }));
    setDetailOverride(null);
    setDetailPlaceId(place.id);
  }

  function focusMarkerOnly(place) {
    setSelection((previous) => ({ id: place.id, nonce: previous.nonce + 1 }));
  }

  function clearSelection() {
    setSelection((previous) => ({ id: null, nonce: previous.nonce }));
  }

  function showOnMap(place) {
    setDetailPlaceId(null);
    focusMarkerOnly(place);
    scrollToSection('map');
  }

  function toggleSavedFilter() {
    setActiveCollectionId(null);
    updateFilters((previous) => ({ savedOnly: !previous.savedOnly }));
    scrollToSection('explore');
  }

  function selectCollectionFilter(collectionId) {
    setActiveCollectionId(collectionId);
    if (collectionId) {
      updateFilters({ savedOnly: false, city: 'All' });
      scrollToSection('explore');
    }
  }

  function resetAllFilters() {
    setActiveCollectionId(null);
    setFilters(INITIAL_FILTERS);
  }

  function changeSort(value) {
    setSortBy(value);
    if (value === 'distance' && geo.status !== 'granted' && geo.status !== 'loading') {
      geo.locate();
    }
  }

  function pickVibe(vibe) {
    setActiveCollectionId(null);
    updateFilters({
      category: vibe.category,
      vibes: vibe.vibe ? [vibe.vibe] : [],
      savedOnly: false,
      ...(vibe.category === 'All' ? { query: '' } : {}),
    });
    scrollToSection('explore');
  }

  return (
    <div className="app-container">
      <Navbar
        savedCount={savedIds.length}
        collectionsCount={collections.length}
        savedOnly={filters.savedOnly}
        onToggleSaved={toggleSavedFilter}
        onOpenCollections={() => setCollectionsModal({ open: true, targetPlaceId: null })}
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
          allPlacesCount={places.length}
          cityPlaceCount={cityPlaceCount}
          cities={cities}
          categories={categories}
          dataStatus={dataStatus}
          dataSource={dataSource}
          dataError={dataError}
          onRetryData={retryDataLoad}
          filters={filters}
          sortBy={activeSort}
          locationStatus={geo.status}
          selectedId={selectedPlace?.id ?? null}
          savedIds={savedIds}
          collections={collections}
          activeCollection={activeCollection}
          onUpdateFilters={updateFilters}
          onToggleVibe={(vibe) => toggleArrayFilter('vibes', vibe)}
          onToggleAmenity={(amenity) => toggleArrayFilter('amenities', amenity)}
          onSortChange={changeSort}
          onClearCollection={() => setActiveCollectionId(null)}
          onResetFilters={resetAllFilters}
          onSelect={openPlaceDetail}
          onToggleSave={toggleSaved}
          onShowOnMap={showOnMap}
          onOpenCollect={(place) =>
            setCollectionsModal({ open: true, targetPlaceId: place.id })
          }
        />

        <MapSection
          places={visiblePlaces}
          cityConfig={selectedCityConfig}
          selectedPlace={selectedPlace}
          selectedId={selectedPlace?.id ?? null}
          focus={focus}
          userPosition={geo.position}
          locationStatus={geo.status}
          markerRefs={markerRefs}
          onLocateMe={geo.locate}
          onMarkerClick={focusMarkerOnly}
          onClearSelection={clearSelection}
          onOpenDetail={openPlaceDetail}
          onShowInList={(place) => revealCard(place.id)}
        />
      </main>

      <Footer />

      <PlaceDetailDrawer
        place={detailPlace}
        saved={detailPlace ? savedIds.includes(detailPlace.id) : false}
        collections={collections}
        onClose={() => setDetailPlaceId(null)}
        onToggleSave={toggleSaved}
        onToggleCollectionPlace={togglePlaceInCollection}
        onCreateCollection={createCollection}
        onExploreOnMap={showOnMap}
      />

      <CollectionsDrawer
        isOpen={collectionsModal.open}
        collections={collections}
        allPlaces={places}
        savedIds={savedIds}
        activeCollectionId={activeCollectionId}
        targetPlace={targetPlace}
        onClose={() => setCollectionsModal({ open: false, targetPlaceId: null })}
        onCreateCollection={createCollection}
        onRenameCollection={renameCollection}
        onDeleteCollection={deleteCollection}
        onTogglePlaceInCollection={togglePlaceInCollection}
        onRemovePlaceFromCollection={removePlaceFromCollection}
        onSelectCollectionFilter={selectCollectionFilter}
        onOpenPlaceDetail={openPlaceDetail}
      />
    </div>
  );
}
