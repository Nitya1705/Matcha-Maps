import { useCallback, useEffect, useState } from 'react';
import { fetchCategories, fetchCities, fetchPlaces } from '../api/places';
import {
  categories as defaultCategories,
  cities as defaultCities,
  places as localPlaces,
} from '../data/places';
import { normalizePlace } from '../utils/normalizePlace';

const normalizedFallbackPlaces = localPlaces.map(normalizePlace).filter(Boolean);

function mergeCities(apiCityNames) {
  if (!Array.isArray(apiCityNames) || apiCityNames.length === 0) {
    return defaultCities;
  }

  const byValue = new Map(defaultCities.map((city) => [city.value.toLowerCase(), city]));
  const merged = defaultCities.filter((city) => city.value !== 'All');

  for (const rawName of apiCityNames) {
    const trimmed = rawName.trim();
    if (!trimmed) continue;
    if (!byValue.has(trimmed.toLowerCase())) {
      const entry = {
        value: trimmed,
        label: trimmed,
        coords: [23.5, 79.0],
        zoom: 12,
      };
      byValue.set(trimmed.toLowerCase(), entry);
      merged.push(entry);
    }
  }

  const allCitiesOption = defaultCities.find((city) => city.value === 'All');
  if (allCitiesOption) merged.push(allCitiesOption);
  return merged;
}

function mergeCategories(apiCategories) {
  if (!Array.isArray(apiCategories) || apiCategories.length === 0) {
    return defaultCategories;
  }

  const known = new Set(defaultCategories.map((item) => item.value.toLowerCase()));
  const extra = apiCategories
    .map((item) => item.trim())
    .filter((item) => item && !known.has(item.toLowerCase()))
    .map((item) => ({
      value: item,
      label: item.charAt(0).toUpperCase() + item.slice(1),
    }));

  return [...defaultCategories, ...extra];
}

export function usePlacesData() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({
    status: 'loading', // 'loading' | 'ready' | 'fallback'
    source: 'api', // 'api' | 'local'
    places: [],
    cities: defaultCities,
    categories: defaultCategories,
    error: null,
  });

  const retry = useCallback(() => {
    setState((previous) => ({
      ...previous,
      status: 'loading',
      error: null,
    }));
    setAttempt((count) => count + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFromBackend() {
      try {
        const [placesResult, apiCitiesResult, apiCategoriesResult] = await Promise.all([
          fetchPlaces({ limit: 200, sortBy: 'id' }, { signal: controller.signal }),
          fetchCities({ signal: controller.signal }).catch(() => []),
          fetchCategories({ signal: controller.signal }).catch(() => []),
        ]);

        if (controller.signal.aborted) return;

        setState({
          status: 'ready',
          source: 'api',
          places: placesResult.places,
          cities: mergeCities(apiCitiesResult),
          categories: mergeCategories(apiCategoriesResult),
          error: null,
        });
      } catch (error) {
        if (controller.signal.aborted || error?.name === 'AbortError') return;

        setState({
          status: 'fallback',
          source: 'local',
          places: normalizedFallbackPlaces,
          cities: defaultCities,
          categories: defaultCategories,
          error: error?.message || 'Unable to connect to the backend API.',
        });
      }
    }

    loadFromBackend();
    return () => controller.abort();
  }, [attempt]);

  return { ...state, retry };
}
