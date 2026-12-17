import { useEffect, useState } from 'react';
import { directionsUrl } from '../utils/maps';
import { formatDistance } from '../utils/distance';

const PIN_ASPECT_RATIOS = ['4 / 5', '3 / 4', '1 / 1', '5 / 4', '4 / 5', '3 / 4', '5 / 6', '1 / 1', '4 / 5'];

export default function PlaceCard({
  place,
  index,
  selected,
  saved,
  inCollectionsCount = 0,
  onSelect,
  onToggleSave,
  onShowOnMap,
  onOpenCollect,
}) {
  const [imageError, setImageError] = useState(false);
  const [isPopping, setIsPopping] = useState(false);

  const ratioIndex =
    typeof place.id === 'number'
      ? Math.abs(place.id) % PIN_ASPECT_RATIOS.length
      : index % PIN_ASPECT_RATIOS.length;
  const aspectRatio = place.aspectRatio ?? PIN_ASPECT_RATIOS[ratioIndex];

  useEffect(() => {
    if (!isPopping) return undefined;
    const timer = window.setTimeout(() => setIsPopping(false), 380);
    return () => window.clearTimeout(timer);
  }, [isPopping]);

  function handleSaveClick() {
    setIsPopping(!saved);
    onToggleSave(place.id);
  }

  return (
    <article
      id={`place-${place.id}`}
      className={`place-card ${selected ? 'selected' : ''}`}
      style={{ '--card-delay': `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="card-image-wrapper" style={{ aspectRatio }}>
        {imageError || !place.image ? (
          <div className="card-image-fallback" aria-hidden="true">
            <span className="fallback-mark">✳</span>
            <p>{place.name}</p>
            <small>{place.category}</small>
          </div>
        ) : (
          <img
            src={place.image}
            alt={place.name}
            loading={index > 2 ? 'lazy' : 'eager'}
            decoding="async"
            onError={() => setImageError(true)}
          />
        )}

        <div className="card-image-overlay" aria-hidden="true" />

        <span className="card-category-tag">{place.category}</span>

        <button
          type="button"
          className={`save-heart ${saved ? 'saved' : ''} ${isPopping ? 'pop' : ''}`}
          onClick={handleSaveClick}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${place.name} from saved places` : `Save ${place.name}`}
        >
          {saved ? '♥' : '♡'}
        </button>

        <span className="card-rating-badge">
          {place.rating ? `★ ${place.rating}` : 'New'}
        </span>
      </div>

      <div className="card-details">
        {place.tag && <span className="card-category">{place.tag}</span>}

        <h3>
          <button
            type="button"
            className="card-title-btn"
            aria-pressed={selected}
            onClick={() => onSelect(place)}
          >
            {place.name}
          </button>
        </h3>

        <p className="card-area">
          <span className="location-dot" aria-hidden="true">
            ↗
          </span>{' '}
          <span>{place.area}</span>
          {place.distance != null && (
            <span className="card-distance">{formatDistance(place.distance)}</span>
          )}
        </p>

        {place.description && <p className="card-desc">{place.description}</p>}

        <div className="card-bottom">
          <div className="card-actions">
            {directionsUrl(place.coords) && (
              <a
                className="view-map-link"
                href={directionsUrl(place.coords)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Get directions to ${place.name} (opens Google Maps)`}
              >
                Directions <span aria-hidden="true">↗</span>
              </a>
            )}

            {place.coords && (
              <button
                type="button"
                className="view-map-link view-map-btn"
                onClick={() => onShowOnMap(place)}
              >
                Take me there <span aria-hidden="true">↗</span>
              </button>
            )}

            <button
              type="button"
              className={`view-map-link collect-link ${inCollectionsCount > 0 ? 'collected' : ''}`}
              onClick={() => onOpenCollect(place)}
              aria-label={`Save ${place.name} to a collection`}
            >
              {inCollectionsCount > 0 ? `Boards (${inCollectionsCount})` : '+ Board'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
