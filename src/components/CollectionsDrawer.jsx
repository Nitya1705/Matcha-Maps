import { useEffect, useState } from 'react';

function CollectionsDrawerContent({
  collections,
  allPlaces,
  savedIds,
  activeCollectionId,
  targetPlace,
  onClose,
  onCreateCollection,
  onRenameCollection,
  onDeleteCollection,
  onTogglePlaceInCollection,
  onRemovePlaceFromCollection,
  onSelectCollectionFilter,
  onOpenPlaceDetail,
}) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  const [expandedId, setExpandedId] = useState(null);

  const placesById = new Map(allPlaces.map((place) => [place.id, place]));

  function handleCreate(event) {
    event.preventDefault();
    const created = onCreateCollection(newName, targetPlace?.id ?? null);
    if (created) {
      setNewName('');
      setExpandedId(created.id);
    }
  }

  function startRename(collection) {
    setEditingId(collection.id);
    setEditingName(collection.name);
  }

  function handleRenameSubmit(event, collectionId) {
    event.preventDefault();
    if (onRenameCollection(collectionId, editingName)) {
      setEditingId(null);
      setEditingName('');
    }
  }

  return (
    <div className="drawer-panel collections-drawer-panel" role="document">
      <div className="drawer-header">
        <span className="drawer-eyebrow">PINTEREST BOARDS · SAVED</span>
        <button
          type="button"
          className="drawer-close-btn"
          onClick={onClose}
          aria-label="Close collections drawer"
        >
          ×
        </button>
      </div>

      <div className="drawer-body">
        <h2 id="collections-drawer-title" className="collections-title">
          {targetPlace ? `Save “${targetPlace.name}” to a collection` : 'Your collections'}
        </h2>
        <p className="collections-subtitle">
          {targetPlace
            ? 'Organise this spot into custom boards or create a new one.'
            : `You have ${savedIds.length} individually saved ${
                savedIds.length === 1 ? 'spot' : 'spots'
              } and ${collections.length} ${
                collections.length === 1 ? 'collection' : 'collections'
              }.`}
        </p>

        <form className="inline-collection-form" onSubmit={handleCreate}>
          <input
            type="text"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            placeholder={
              targetPlace
                ? 'New collection name (adds spot)…'
                : 'Create a collection (e.g. Weekend Matcha)…'
            }
            aria-label="Create new collection"
            maxLength={40}
          />
          <button type="submit" disabled={!newName.trim()}>
            {targetPlace ? 'Create & add' : 'Create'}
          </button>
        </form>

        {targetPlace && collections.length > 0 && (
          <div className="collection-target-section">
            <span className="collection-section-label">Quick add / remove</span>
            <div className="detail-collections-list">
              {collections.map((collection) => {
                const isIncluded = collection.placeIds.includes(targetPlace.id);
                return (
                  <button
                    key={collection.id}
                    type="button"
                    className={`detail-collection-chip ${isIncluded ? 'active' : ''}`}
                    onClick={() => onTogglePlaceInCollection(collection.id, targetPlace.id)}
                    aria-pressed={isIncluded}
                  >
                    <span>{isIncluded ? '✓' : '+'}</span> {collection.name} (
                    {collection.placeIds.length})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {collections.length === 0 ? (
          <div className="collections-empty">
            <p>No collections yet.</p>
            <span>Create a board above to curate study dates, coffee runs or weekend plans.</span>
          </div>
        ) : (
          <div className="collections-list">
            {collections.map((collection) => {
              const memberPlaces = collection.placeIds
                .map((id) => placesById.get(id))
                .filter(Boolean);
              const isExpanded = expandedId === collection.id;
              const isFiltered = activeCollectionId === collection.id;

              return (
                <div
                  key={collection.id}
                  className={`collection-card ${isFiltered ? 'active' : ''}`}
                >
                  <div className="collection-card-top">
                    <div className="collection-thumbs" aria-hidden="true">
                      {memberPlaces.slice(0, 3).map((place) => (
                        <img
                          key={place.id}
                          src={place.image}
                          alt=""
                          onError={(event) => {
                            event.currentTarget.style.display = 'none';
                          }}
                        />
                      ))}
                      {memberPlaces.length === 0 && (
                        <span className="collection-thumb-empty">✳</span>
                      )}
                    </div>

                    <div className="collection-meta">
                      {editingId === collection.id ? (
                        <form
                          className="collection-rename-form"
                          onSubmit={(event) => handleRenameSubmit(event, collection.id)}
                        >
                          <input
                            type="text"
                            value={editingName}
                            onChange={(event) => setEditingName(event.target.value)}
                            aria-label="Rename collection"
                            maxLength={40}
                            autoFocus
                          />
                          <button type="submit" disabled={!editingName.trim()}>
                            Save
                          </button>
                          <button
                            type="button"
                            className="cancel-btn"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </button>
                        </form>
                      ) : (
                        <>
                          <h3>{collection.name}</h3>
                          <span>
                            {memberPlaces.length}{' '}
                            {memberPlaces.length === 1 ? 'place' : 'places'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="collection-card-actions">
                    <button
                      type="button"
                      className={`collection-action-btn ${isFiltered ? 'active' : ''}`}
                      onClick={() => {
                        onSelectCollectionFilter(isFiltered ? null : collection.id);
                        onClose();
                      }}
                    >
                      {isFiltered ? 'Showing on grid ✓' : 'View on grid'}
                    </button>

                    <button
                      type="button"
                      className="collection-action-btn"
                      onClick={() => setExpandedId(isExpanded ? null : collection.id)}
                      aria-expanded={isExpanded}
                    >
                      {isExpanded ? 'Hide places' : 'Manage'}
                    </button>

                    <button
                      type="button"
                      className="collection-action-btn"
                      onClick={() => startRename(collection)}
                    >
                      Rename
                    </button>

                    <button
                      type="button"
                      className="collection-action-btn danger"
                      onClick={() => {
                        if (isFiltered) onSelectCollectionFilter(null);
                        onDeleteCollection(collection.id);
                      }}
                    >
                      Delete
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="collection-places-list">
                      {memberPlaces.length > 0 ? (
                        memberPlaces.map((place) => (
                          <div key={place.id} className="collection-place-row">
                            <button
                              type="button"
                              className="collection-place-link"
                              onClick={() => {
                                onClose();
                                onOpenPlaceDetail(place);
                              }}
                            >
                              <img
                                src={place.image}
                                alt=""
                                onError={(event) => {
                                  event.currentTarget.style.display = 'none';
                                }}
                              />
                              <span>
                                <strong>{place.name}</strong>
                                <small>{place.area}</small>
                              </span>
                            </button>
                            <button
                              type="button"
                              className="collection-remove-btn"
                              onClick={() =>
                                onRemovePlaceFromCollection(collection.id, place.id)
                              }
                              aria-label={`Remove ${place.name} from ${collection.name}`}
                            >
                              Remove
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="collection-empty-places">
                          No places in this collection yet. Use “+ Board” on any card to add
                          places.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CollectionsDrawer({ isOpen, onClose, ...props }) {
  useEffect(() => {
    if (!isOpen) return undefined;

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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="collections-drawer-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <CollectionsDrawerContent
        key={props.targetPlace?.id ?? 'all'}
        onClose={onClose}
        {...props}
      />
    </div>
  );
}
