import { useCallback, useEffect, useState } from 'react';

const COLLECTIONS_STORAGE_KEY = 'matcha_saved_collections';

function loadStoredCollections() {
  try {
    const parsed = JSON.parse(localStorage.getItem(COLLECTIONS_STORAGE_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        Array.isArray(item.placeIds),
    );
  } catch {
    return [];
  }
}

export function useCollections() {
  const [collections, setCollections] = useState(loadStoredCollections);

  useEffect(() => {
    try {
      localStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(collections));
    } catch {
      // Ignore storage quota / privacy mode errors so the app remains usable.
    }
  }, [collections]);

  const createCollection = useCallback((rawName, initialPlaceId = null) => {
    const name = String(rawName ?? '').trim();
    if (!name) return null;

    const newId = `col-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const newCollection = {
      id: newId,
      name,
      placeIds: initialPlaceId != null ? [initialPlaceId] : [],
      createdAt: new Date().toISOString(),
    };

    setCollections((previous) => [...previous, newCollection]);
    return newCollection;
  }, []);

  const renameCollection = useCallback((collectionId, rawName) => {
    const name = String(rawName ?? '').trim();
    if (!name) return false;

    setCollections((previous) =>
      previous.map((col) => (col.id === collectionId ? { ...col, name } : col)),
    );
    return true;
  }, []);

  const deleteCollection = useCallback((collectionId) => {
    setCollections((previous) => previous.filter((col) => col.id !== collectionId));
  }, []);

  const addPlaceToCollection = useCallback((collectionId, placeId) => {
    setCollections((previous) =>
      previous.map((col) => {
        if (col.id !== collectionId || col.placeIds.includes(placeId)) return col;
        return { ...col, placeIds: [...col.placeIds, placeId] };
      }),
    );
  }, []);

  const removePlaceFromCollection = useCallback((collectionId, placeId) => {
    setCollections((previous) =>
      previous.map((col) => {
        if (col.id !== collectionId) return col;
        return {
          ...col,
          placeIds: col.placeIds.filter((id) => id !== placeId),
        };
      }),
    );
  }, []);

  const togglePlaceInCollection = useCallback((collectionId, placeId) => {
    setCollections((previous) =>
      previous.map((col) => {
        if (col.id !== collectionId) return col;
        const exists = col.placeIds.includes(placeId);
        return {
          ...col,
          placeIds: exists
            ? col.placeIds.filter((id) => id !== placeId)
            : [...col.placeIds, placeId],
        };
      }),
    );
  }, []);

  return {
    collections,
    createCollection,
    renameCollection,
    deleteCollection,
    addPlaceToCollection,
    removePlaceFromCollection,
    togglePlaceInCollection,
  };
}
