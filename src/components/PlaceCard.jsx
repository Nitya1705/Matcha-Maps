import { directionsUrl } from '../utils/maps';
import { formatDistance } from '../utils/distance';

export default function PlaceCard({
  place,
  index,
  selected,
  saved,
  onSelect,
  onToggleSave,
  onShowOnMap,
}) {
  return (
    <article
      id={`place-${place.id}`}
      className={`place-card ${selected ? 'selected' : ''}`}
      onClick={() => onSelect(place)}
    >
      <div className="card-image-wrapper">
        <img src={place.image} alt={place.name} loading={index > 2 ? 'lazy' : 'eager'} />

        <span className="card-category-tag">{place.category}</span>

        <button
          className={`save-heart ${saved ? 'saved' : ''}`}
          onClick={(event) => {
            event.stopPropagation();
            onToggleSave(place.id);
          }}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${place.name} from saved places` : `Save ${place.name}`}
        >
          {saved ? '♥' : '♡'}
        </button>

        <span className="card-rating-badge">{place.rating ? `★ ${place.rating}` : 'New'}</span>
      </div>

      <div className="card-details">
        <div className="card-topline">
          <span className="card-category">{place.tag}</span>
          <span className="card-editorial-mark">MM. / 01</span>
        </div>

        <h3>
          <button
            type="button"
            className="card-title-btn"
            aria-pressed={selected}
            onClick={(event) => {
              event.stopPropagation();
              onSelect(place);
            }}
          >
            {place.name}
          </button>
        </h3>

        <p className="card-area">
          <span className="location-dot">↗</span> {place.area}
          {place.distance != null && (
            <span className="card-distance">{formatDistance(place.distance)}</span>
          )}
        </p>

        <p className="card-desc">{place.description}</p>

        <div className="card-bottom">
          <span className="card-vibe-note">a place to romanticise life ♡</span>

          <div className="card-actions">
            <a
              className="view-map-link"
              href={directionsUrl(place.coords)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              aria-label={`Get directions to ${place.name} (opens Google Maps)`}
            >
              Directions <span>↗</span>
            </a>

            <button
              className="view-map-link"
              onClick={(event) => {
                event.stopPropagation();
                onShowOnMap(place);
              }}
            >
              Take me there <span>↗</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
