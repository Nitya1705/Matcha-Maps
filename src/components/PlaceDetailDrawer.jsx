import { useEffect, useState } from 'react';
import { amenityOptions } from '../data/places';
import { formatDistance } from '../utils/distance';
import { directionsUrl } from '../utils/maps';

function getAmenityStatus(amenities, key) {
  if (!amenities || amenities[key] == null) {
    return { label: 'Info unavailable', tone: 'muted' };
  }
  return amenities[key]
    ? { label: 'Available', tone: 'yes' }
    : { label: 'Not available', tone: 'no' };
}

function PlaceDetailContent({
  place,
  saved,
  collections,
  onClose,
  onToggleSave,
  onToggleCollectionPlace,
  onCreateCollection,
  onExploreOnMap,
}) {
  const photos = [
    place.image,
    ...(Array.isArray(place.gallery) ? place.gallery : []),
  ].filter(Boolean);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [failedPhotos, setFailedPhotos] = useState({});
  const [newCollectionName, setNewCollectionName] = useState('');

  const currentPhoto = photos[activePhotoIndex] || place.image || null;
  const currentPhotoFailed = !currentPhoto || failedPhotos[currentPhoto];

  function handleCreateAndAdd(event) {
    event.preventDefault();
    const created = onCreateCollection(newCollectionName, place.id);
    if (created) {
      setNewCollectionName('');
    }
  }

  return (
    <div className="drawer-panel detail-drawer-panel" role="document">
      <div className="drawer-header">
        <span className="drawer-eyebrow">
          {place.category} · {place.city || 'Kanpur'}
        </span>
        <button
          type="button"
          className="drawer-close-btn"
          onClick={onClose}
          aria-label="Close place details"
        >
          ×
        </button>
      </div>

      <div className="drawer-body">
        <div className="detail-gallery">
          <div className="detail-cover-wrapper">
            {currentPhotoFailed ? (
              <div className="card-image-fallback" aria-hidden="true">
                <span className="fallback-mark">✳</span>
                <p>{place.name}</p>
                <small>Photo unavailable</small>
              </div>
            ) : (
              <img
                src={currentPhoto}
                alt={`${place.name}${photos.length > 1 ? ` (${activePhotoIndex + 1} of ${photos.length})` : ''}`}
                onError={() =>
                  setFailedPhotos((prev) => ({ ...prev, [currentPhoto]: true }))
                }
              />
            )}

            <button
              type="button"
              className={`save-heart detail-save-heart ${saved ? 'saved' : ''}`}
              onClick={() => onToggleSave(place.id)}
              aria-pressed={saved}
              aria-label={saved ? `Remove ${place.name} from saved places` : `Save ${place.name}`}
            >
              {saved ? '♥' : '♡'}
            </button>

            <span className="card-rating-badge">
              {place.rating ? `★ ${place.rating}` : 'New · Unrated'}
            </span>
          </div>

          {photos.length > 1 ? (
            <div className="detail-thumbnails" role="group" aria-label="Additional photographs">
              {photos.map((photoUrl, idx) => (
                <button
                  key={photoUrl}
                  type="button"
                  className={`detail-thumb-btn ${idx === activePhotoIndex ? 'active' : ''}`}
                  onClick={() => setActivePhotoIndex(idx)}
                  aria-label={`View photo ${idx + 1} of ${place.name}`}
                  aria-pressed={idx === activePhotoIndex}
                >
                  <img src={photoUrl} alt="" />
                </button>
              ))}
            </div>
          ) : (
            <p className="detail-gallery-note">Additional gallery photos not yet available.</p>
          )}
        </div>

        <div className="detail-heading">
          {place.tag && <span className="card-category">{place.tag}</span>}
          <h2 id="detail-drawer-title">{place.name}</h2>
          <p className="detail-location">
            <span className="location-dot" aria-hidden="true">
              ↗
            </span>{' '}
            {place.area}
            {place.distance != null && (
              <span className="card-distance">{formatDistance(place.distance)}</span>
            )}
          </p>
        </div>

        <p className="detail-description">
          {place.description || 'Full description unavailable.'}
        </p>

        {Array.isArray(place.vibes) && place.vibes.length > 0 && (
          <div className="detail-section">
            <h3>Vibe</h3>
            <div className="detail-vibes">
              {place.vibes.map((vibe) => (
                <span key={vibe} className="detail-vibe-pill">
                  {vibe}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="detail-info-grid">
          <div className="detail-info-card">
            <span className="detail-info-label">Opening hours</span>
            <p className={place.openingHours ? 'detail-info-value' : 'detail-info-unavailable'}>
              {place.openingHours || 'Hours unavailable'}
            </p>
          </div>
          <div className="detail-info-card">
            <span className="detail-info-label">Price range</span>
            <p className={place.priceRange ? 'detail-info-value' : 'detail-info-unavailable'}>
              {place.priceRange || 'Price range unavailable'}
            </p>
          </div>
          <div className="detail-info-card">
            <span className="detail-info-label">Rating</span>
            <p className={place.rating ? 'detail-info-value' : 'detail-info-unavailable'}>
              {place.rating ? `★ ${place.rating} / 5` : 'Not yet rated'}
            </p>
          </div>
          <div className="detail-info-card">
            <span className="detail-info-label">Category</span>
            <p className="detail-info-value">{place.category}</p>
          </div>
        </div>

        <div className="detail-section">
          <h3>Amenities</h3>
          <ul className="detail-amenities-list">
            {amenityOptions.map((amenity) => {
              const status = getAmenityStatus(place.amenities, amenity.key);
              return (
                <li key={amenity.key} className={`detail-amenity-item ${status.tone}`}>
                  <span>{amenity.label}</span>
                  <span className="detail-amenity-status">{status.label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="detail-section">
          <h3>Save to a collection</h3>
          {collections.length > 0 ? (
            <div className="detail-collections-list">
              {collections.map((collection) => {
                const isMember = collection.placeIds.includes(place.id);
                return (
                  <button
                    key={collection.id}
                    type="button"
                    className={`detail-collection-chip ${isMember ? 'active' : ''}`}
                    onClick={() => onToggleCollectionPlace(collection.id, place.id)}
                    aria-pressed={isMember}
                  >
                    <span>{isMember ? '✓' : '+'}</span> {collection.name}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="detail-muted-note">
              No collections yet. Create your first board below.
            </p>
          )}

          <form className="inline-collection-form" onSubmit={handleCreateAndAdd}>
            <input
              type="text"
              value={newCollectionName}
              onChange={(event) => setNewCollectionName(event.target.value)}
              placeholder="New collection name…"
              aria-label="New collection name"
              maxLength={40}
            />
            <button type="submit" disabled={!newCollectionName.trim()}>
              Create & save
            </button>
          </form>
        </div>
      </div>

      <div className="drawer-footer">
        <button
          type="button"
          className={`drawer-btn secondary ${saved ? 'active' : ''}`}
          onClick={() => onToggleSave(place.id)}
          aria-pressed={saved}
        >
          {saved ? '♥ Saved' : '♡ Save'}
        </button>

        {directionsUrl(place.coords) && (
          <a
            className="drawer-btn secondary"
            href={directionsUrl(place.coords)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Directions ↗
          </a>
        )}

        {place.coords && (
          <button
            type="button"
            className="drawer-btn primary"
            onClick={() => onExploreOnMap(place)}
          >
            Explore on map ↗
          </button>
        )}
      </div>
    </div>
  );
}

export default function PlaceDetailDrawer({
  place,
  saved,
  collections,
  onClose,
  onToggleSave,
  onToggleCollectionPlace,
  onCreateCollection,
  onExploreOnMap,
}) {
  useEffect(() => {
    if (!place) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [place, onClose]);

  if (!place) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-drawer-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <PlaceDetailContent
        key={place.id}
        place={place}
        saved={saved}
        collections={collections}
        onClose={onClose}
        onToggleSave={onToggleSave}
        onToggleCollectionPlace={onToggleCollectionPlace}
        onCreateCollection={onCreateCollection}
        onExploreOnMap={onExploreOnMap}
      />
    </div>
  );
}
