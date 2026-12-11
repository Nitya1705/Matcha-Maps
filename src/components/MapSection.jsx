import { useEffect, useRef } from 'react';
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MAP_CENTER, MAP_ZOOM } from '../data/places';
import { directionsUrl } from '../utils/maps';
import { formatDistance } from '../utils/distance';
import { prefersReducedMotion } from '../utils/scroll';

const createMatchaPin = (isActive = false) =>
  L.divIcon({
    className: isActive ? 'matcha-map-pin active' : 'matcha-map-pin',
    html: '<span class="matcha-pin-inner"><span class="matcha-pin-glyph">✳</span></span>',
    iconSize: isActive ? [38, 46] : [34, 42],
    iconAnchor: isActive ? [19, 42] : [17, 38],
    popupAnchor: [0, isActive ? -42 : -38],
  });

const matchaPin = createMatchaPin(false);
const matchaPinActive = createMatchaPin(true);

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
    map.flyTo(focusCoords, targetZoom, { duration: 1.0 });

    return () => {
      map.off('moveend', openTargetPopup);
    };
  }, [focusId, focusCoords, focusNonce, markerRefs, map]);

  return null;
}

// Re-frames the map whenever the *set* of visible places or selected city changes.
// Re-sorting keeps the same set, so it never moves the map.
function FitToResults({ places, cityConfig }) {
  const map = useMap();
  const lastKey = useRef(null);
  const placesKey = places
    .map((place) => place.id)
    .sort((a, b) => a - b)
    .join(',');
  const key = `${cityConfig?.value ?? 'All'}|${placesKey}`;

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
    const options = { padding: [50, 50], maxZoom: 15 };
    if (isFirstFit || reduceMotion) map.fitBounds(bounds, { ...options, animate: false });
    else map.flyToBounds(bounds, { ...options, duration: 0.8 });
  }, [key, places, cityConfig, map]);

  return null;
}

export default function MapSection({
  places,
  cityConfig,
  selectedId,
  focus,
  userPosition,
  markerRefs,
  onMarkerClick,
  onOpenDetail,
  onShowInList,
}) {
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
        {places.length === 0 && (
          <div className="map-empty-banner" role="status">
            No mapped places to display for{' '}
            <strong>{cityConfig?.label || 'this selection'}</strong>.
          </div>
        )}
        <MapContainer
          center={MAP_CENTER}
          zoom={MAP_ZOOM}
          scrollWheelZoom={false}
          style={{ height: '440px', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitToResults places={places} cityConfig={cityConfig} />
          <MapFocus focus={focus} markerRefs={markerRefs} />

          {userPosition && (
            <CircleMarker
              center={userPosition}
              radius={8}
              pathOptions={{ color: '#fffdf8', weight: 3, fillColor: '#3f5a3c', fillOpacity: 1 }}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                You're here
              </Tooltip>
            </CircleMarker>
          )}

          {places.map((place) => {
            const isSelected = place.id === selectedId;
            return (
              <Marker
                key={place.id}
                position={place.coords}
                icon={isSelected ? matchaPinActive : matchaPin}
                zIndexOffset={isSelected ? 500 : 0}
                ref={(element) => {
                  if (element) markerRefs.current[place.id] = element;
                  else delete markerRefs.current[place.id];
                }}
                eventHandlers={{ click: () => onMarkerClick(place) }}
              >
                <Popup>
                  <div className="map-popup-content">
                    <span className="popup-eyebrow">A LITTLE SPOT TO LOVE ✳</span>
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
                          In the list ↑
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

      <p className="map-footnote">Save the spot. Plan the fit. Make a little memory. ♡</p>
    </section>
  );
}
