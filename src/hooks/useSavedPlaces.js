import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'matcha_saved_ids';

export function useSavedPlaces() {
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // The app still works if browser storage is unavailable.
    }
  }, [savedIds]);

  const toggleSaved = useCallback((id) => {
    setSavedIds((previous) =>
      previous.includes(id) ? previous.filter((savedId) => savedId !== id) : [...previous, id],
    );
  }, []);

  return { savedIds, toggleSaved };
}
