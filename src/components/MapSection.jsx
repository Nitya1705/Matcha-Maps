import { useEffect, useRef, useState } from 'react';
import {
  CircleMarker,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MAP_CENTER, MAP_ZOOM } from '../data/places';
import { directionsUrl } from '../utils/maps';
import { formatDistance } from '../utils/distance';
import { prefersReducedMotion } from '../utils/scroll';

const MAP_LOCATION_MESSAGES = {
  denied: 'Location permission denied. Enable it in browser settings to use Locate me.',
  timeout: 'Location request timed out. Please try again.',
  unavailable: 'Unable to detect your location right now. Check GPS or network.',
  unsupported: 'Your browser does not support location sharing.',
};

const createMatchaPin = (isActive = false) =>
  L.divIcon({
    className: isActive ? 'matcha-map-pin active' : 'matcha-map-pin',
    html: isActive
      ? '<span class="matcha-pin-pulse" aria-hidden="true"></span><span class="matcha-pin-inner"><span class="matcha-pin-glyph">✳</span></span>'
      : '<span class="matcha-pin-inner"><span class="matcha-pin-glyph">✳</span></span>',
    iconSize: isActive ? [42, 50] : [34, 42],
    iconAnchor: isActive ? [21, 46] : [17, 38],
    popupAnchor: [0, isActive ? -44 : -38],
  });

const matchaPin = createMatchaPin(false);
const matchaPinActive = createMatchaPin(true);

function MapBackgroundEvents({ onBackgroundClick }) {
  useMapEvents({
    click: () => {
      onBackgroundClick?.();
    },
  });
  return null;
}

// `nonce` changes on every place selection, so choosing the same place again
// (after panning away) still re-centres the map and synchronizes its popup.
function MapFocus({ focus, markerRefs }) {
  const map = useMap();
  const focusId = focus?.id ?? null;
  const focusCoords = focus?.coords ?? null;
  const focusNonce = focus?.nonce ?? 0;

  useEffect(() => {
    if (!focusCoords || focusId == null) {
      map.closePopup();
      return undefined;
    }

    const openTargetPopup = () => {
      const marker = markerRefs.current[focusId];
      if (marker && !marker.isPopupOpen()) {
        marker.openPopup();
      }
    };

    const targetZoom = Math.max(map.getZoom(), 15);
    const alreadyFocused =
      map.getCenter().distanceTo(focusCoords) < 25 && map.getZoom() >= 15;

    if (alreadyFocused) {
      openTargetPopup();
      return undefined;
    }

    if (prefersReducedMotion()) {
      map.setView(focusCoords, targetZoom, { animate: false });
      openTargetPopup();
      return undefined;
    }

    map.once('moveend', openTargetPopup);
    map.flyTo(focusCoords, targetZoom, { duration: 0.9 });

    return () => {
      map.off('moveend', openTargetPopup);
    };
  }, [focusId, focusCoords, focusNonce, markerRefs, map]);

  return null;
}

// Centers the map on the user's position only after an explicit "Locate me" action.
function UserLocationFocus({ userPosition, userFocusNonce, pendingLocateRef, locationStatus }) {
  const map = useMap();

  useEffect(() => {
    if (!userPosition && locationStatus !== 'loading' && locationStatus !== 'idle') {
      pendingLocateRef.current = false;
      return;
    }
    if (!userPosition || !pendingLocateRef.current) return;

    pendingLocateRef.current = false;
    const targetZoom = Math.max(map.getZoom(), 14);
    if (prefersReducedMotion()) {
      map.setView(userPosition, targetZoom, { animate: false });
    } else {
      map.flyTo(userPosition, targetZoom, { duration: 0.9 });
    }
  }, [userPosition, userFocusNonce, locationStatus, pendingLocateRef, map]);

  return null;
}

// Re-frames the map whenever the *set* of visible places, selected city, or
// explicit "Reset map" trigger changes. Re-sorting never moves the map.
function FitToResults({ places, cityConfig, resetNonce }) {
  const map = useMap();
  const lastKey = useRef(null);
  const placesKey = places
    .map((place) => place.id)
    .sort((a, b) => a - b)
    .join(',');
  const key = `${cityConfig?.value ?? 'All'}|${placesKey}|${resetNonce}`;

  useEffect(() => {
    if (lastKey.current === key) return;
    const isFirstFit = lastKey.current === null;
    lastKey.current = key;

    const reduceMotion = prefersReducedMotion();

    if (places.length === 0) {
      if (cityConfig?.coords) {
        if (isFirstFit || reduceMotion) {
          map.setView(cityConfig.coords, cityConfig.zoom ?? MAP_ZOOM, { animate: false });
        } else {
          map.flyTo(cityConfig.coords, cityConfig.zoom ?? MAP_ZOOM, { duration: 0.8 });
        }
      }
      return;
    }

    if (places.length === 1) {
      if (reduceMotion) map.setView(places[0].coords, 15, { animate: false });
      else map.flyTo(places[0].coords, 15, { duration: 0.8 });
      return;
    }

    const bounds = L.latLngBounds(places.map((place) => place.coords));
    const options = { padding: [54, 54], maxZoom: 15 };
    if (isFirstFit || reduceMotion) map.fitBounds(bounds, { ...options, animate: false });
    else map.flyToBounds(bounds, { ...options, duration: 0.8 });
  }, [key, places, cityConfig, map]);

  return null;
}

export default function MapSection({
  places,
  cityConfig,
  selectedPlace,
  selectedId,
  focus,
  userPosition,
  locationStatus,
  markerRefs,
  onLocateMe,
  onMarkerClick,
  onClearSelection,
  onOpenDetail,
  onShowInList,
}) {
  const [userFocusNonce, setUserFocusNonce] = useState(0);
  const [resetNonce, setResetNonce] = useState(0);
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const pendingLocateRef = useRef(false);
  const controlsRef = useRef(null);

  useEffect(() => {
    const el = controlsRef.current;
    if (!el) return;
    L.DomEvent.disableClickPropagation(el);
    L.DomEvent.disableScrollPropagation(el);
  }, []);

  function handleLocateClick() {
    setNoticeDismissed(false);
    pendingLocateRef.current = true;
    if (userPosition) {
      setUserFocusNonce((prev) => prev + 1);
    }
    onLocateMe?.();
  }

  function handleResetMap() {
    onClearSelection?.();
    setResetNonce((prev) => prev + 1);
  }

  const mappablePlaces = places.filter(
    (place) => Array.isArray(place.coords) && place.coords.length === 2,
  );
  const errorMessage = !noticeDismissed ? MAP_LOCATION_MESSAGES[locationStatus] : null;
  const isLocating = locationStatus === 'loading';

  return (
    <section className="map-section" id="map">
      <div className="map-intro">
        <div className="map-intro-copy">
          <span className="eyebrow">YOUR LITTLE CITY GUIDE · MM.</span>
          <h2>
            Meet me <em>somewhere lovely.</em>
          </h2>
          <p>
            Find your next coffee date, study corner or little escape. Your next favourite spot
            might be closer than you think.
          </p>
        </div>
        <div className="map-location-stamp" aria-hidden="true">
          <span>THE LOCAL</span>
          <span>HOT SPOT</span>
          <span>FINDER ✳</span>
        </div>
      </div>

      <div className="map-wrapper">
        <div
          ref={controlsRef}
          className="map-overlay-controls"
          role="toolbar"
          aria-label="Map controls"
        >
          <button
            type="button"
            className={`map-control-btn ${userPosition ? 'located' : ''}`}
            onClick={handleLocateClick}
            disabled={isLocating || locationStatus === 'unsupported'}
            aria-busy={isLocating}
          >
            <span className={`locate-dot ${isLocating ? 'pulsing' : ''}`} aria-hidden="true">
              ◎
            </span>
            {isLocating ? 'Locating…' : userPosition ? 'My location' : 'Locate me'}
          </button>

          <button
            type="button"
            className="map-control-btn"
            onClick={handleResetMap}
            title="Show all visible spots on map"
          >
            Reset view
          </button>

          {selectedPlace && (
            <button
              type="button"
              className="map-selected-pill"
              onClick={handleResetMap}
              aria-label={`Clear selection for ${selectedPlace.name}`}
            >
              <span>{selectedPlace.name}</span>
              <span aria-hidden="true">×</span>
            </button>
          )}
        </div>

        {errorMessage && (
          <div className="map-status-toast" role="status">
            <span>{errorMessage}</span>
            <button
              type="button"
              className="map-toast-close"
              onClick={() => setNoticeDismissed(true)}
              aria-label="Dismiss location message"
            >
              ×
            </button>
          </div>
        )}

        {mappablePlaces.length === 0 && (
          <div className="map-empty-banner" role="status">
            {places.length > 0 ? (
              <>
                Places in <strong>{cityConfig?.label || 'this view'}</strong> do not have map
                coordinates yet.
              </>
            ) : (
              <>
                No mapped places to display for{' '}
                <strong>{cityConfig?.label || 'this selection'}</strong>.
              </>
            )}
          </div>
        )}

        <MapContainer
          center={MAP_CENTER}
          zoom={MAP_ZOOM}
          scrollWheelZoom={false}
          style={{ height: '460px', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapBackgroundEvents onBackgroundClick={onClearSelection} />
          <FitToResults
            places={mappablePlaces}
            cityConfig={cityConfig}
            resetNonce={resetNonce}
          />
          <MapFocus focus={focus} markerRefs={markerRefs} />
          <UserLocationFocus
            userPosition={userPosition}
            userFocusNonce={userFocusNonce}
            pendingLocateRef={pendingLocateRef}
            locationStatus={locationStatus}
          />

          {userPosition && (
            <>
              <CircleMarker
                center={userPosition}
                radius={18}
                interactive={false}
                pathOptions={{
                  color: 'transparent',
                  fillColor: '#53714d',
                  fillOpacity: 0.18,
                }}
              />
              <CircleMarker
                center={userPosition}
                radius={8}
                pathOptions={{
                  color: '#fffdf8',
                  weight: 3,
                  fillColor: '#3f5a3c',
                  fillOpacity: 1,
                }}
              >
                <Tooltip direction="top" offset={[0, -8]}>
                  You are here
                </Tooltip>
              </CircleMarker>
            </>
          )}

          {mappablePlaces.map((place) => {
            const isSelected = place.id === selectedId;
            return (
              <Marker
                key={place.id}
                position={place.coords}
                icon={isSelected ? matchaPinActive : matchaPin}
                zIndexOffset={isSelected ? 1000 : 0}
                ref={(element) => {
                  if (element) markerRefs.current[place.id] = element;
                  else delete markerRefs.current[place.id];
                }}
                eventHandlers={{ click: () => onMarkerClick(place) }}
              >
                <Popup
                  maxWidth={250}
                  autoPanPaddingTopLeft={[16, 68]}
                  autoPanPaddingBottomRight={[16, 20]}
                >
                  <div className="map-popup-content">
                    <span className="popup-eyebrow">
                      {place.category} · {place.city || 'Kanpur'}
                    </span>
                    <strong>{place.name}</strong>
                    <p className="popup-area">
                      <span aria-hidden="true">↗</span> {place.area}
                      {place.distance != null && (
                        <span className="popup-distance">{formatDistance(place.distance)}</span>
                      )}
                    </p>
                    <div className="popup-bottom">
                      {place.rating ? (
                        <span className="popup-rating">★ {place.rating}</span>
                      ) : (
                        <span className="popup-note">new to the guide ♡</span>
                      )}
                      <span className="popup-links">
                        <button
                          type="button"
                          className="popup-list-link"
                          onClick={() => onOpenDetail(place)}
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          className="popup-list-link"
                          onClick={() => onShowInList(place)}
                        >
                          In list ↑
                        </button>
                        <a
                          className="popup-directions"
                          href={directionsUrl(place.coords)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Directions ↗
                        </a>
                      </span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      <p className="map-footnote">
        Tap any pin to highlight its card, or use Locate me to see spots nearest you. ♡
      </p>
    </section>
  );
}
