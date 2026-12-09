import { useEffect, useRef } from 'react';
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MAP_CENTER, MAP_ZOOM } from '../data/places';
import { directionsUrl } from '../utils/maps';
import { formatDistance } from '../utils/distance';

const cherryPin = L.divIcon({
  className: 'cherry-map-pin',
  html: '<span class="cherry-pin-inner">✳</span>',
  iconSize: [34, 42],
  iconAnchor: [17, 38],
  popupAnchor: [0, -38],
});

// `nonce` changes on every "show me this place" click, so choosing the same
// place again (after panning away) still re-centres the map.
function MapFocus({ coords, nonce }) {
  const map = useMap();

  useEffect(() => {
    if (coords) map.flyTo(coords, 15, { duration: 1.2 });
  }, [coords, nonce, map]);

  return null;
}

// Re-frames the map whenever the *set* of visible places changes (search, category,
// saved-only). Re-sorting keeps the same set, so it never moves the map.
function FitToResults({ places }) {
  const map = useMap();
  const lastKey = useRef(null);
  const key = places
    .map((place) => place.id)
    .sort((a, b) => a - b)
    .join(',');

  useEffect(() => {
    if (lastKey.current === key) return;
    const isFirstFit = lastKey.current === null;
    lastKey.current = key;

    if (places.length === 0) return;
    if (places.length === 1) {
      map.flyTo(places[0].coords, 15, { duration: 0.8 });
      return;
    }

    const bounds = L.latLngBounds(places.map((place) => place.coords));
    const options = { padding: [50, 50], maxZoom: 15 };
    if (isFirstFit) map.fitBounds(bounds, { ...options, animate: false });
    else map.flyToBounds(bounds, { ...options, duration: 0.8 });
  }, [key, places, map]);

  return null;
}

export default function MapSection({
  places,
  focus,
  userPosition,
  markerRefs,
  onMarkerClick,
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
        <div className="map-location-stamp">
          <span>THE LOCAL</span>
          <span>HOT SPOT</span>
          <span>FINDER ✳</span>
        </div>
      </div>

      <div className="map-wrapper">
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

          <FitToResults places={places} />

          {focus && <MapFocus coords={focus.coords} nonce={focus.nonce} />}

          {userPosition && (
            <CircleMarker
              center={userPosition}
              radius={8}
              pathOptions={{ color: '#fff', weight: 3, fillColor: '#c74750', fillOpacity: 1 }}
            >
              <Tooltip direction="top" offset={[0, -8]}>
                You're here
              </Tooltip>
            </CircleMarker>
          )}

          {places.map((place) => (
            <Marker
              key={place.id}
              position={place.coords}
              icon={cherryPin}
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
                    ↗ {place.area}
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
          ))}
        </MapContainer>
      </div>

      <p className="map-footnote">Save the spot. Plan the fit. Make a little memory. ♡</p>
    </section>
  );
}
