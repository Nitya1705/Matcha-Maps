import { normalizePlace } from '../utils/normalizePlace';

export class ApiError extends Error {
  constructor(message, { status = null, code = 'API_ERROR' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export function getApiBaseUrl() {
  const configured = import.meta.env?.VITE_API_BASE_URL ?? '';
  return String(configured).trim().replace(/\/+$/, '');
}

async function requestJson(path, { signal, timeoutMs = 8000 } = {}) {
  const url = `${getApiBaseUrl()}${path}`;
  const controller = new AbortController();
  let timedOut = false;

  const handleExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', handleExternalAbort, { once: true });
  }

  const timer = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new ApiError(`Request failed with status ${response.status}`, {
        status: response.status,
        code: 'HTTP_ERROR',
      });
    }

    try {
      return await response.json();
    } catch {
      throw new ApiError('Invalid JSON response from server', {
        status: response.status,
        code: 'INVALID_JSON',
      });
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (timedOut) {
      throw new ApiError('Backend request timed out', { code: 'TIMEOUT' });
    }
    if (error?.name === 'AbortError') {
      throw error;
    }
    throw new ApiError(error?.message || 'Unable to reach backend API', {
      code: 'NETWORK_ERROR',
    });
  } finally {
    globalThis.clearTimeout(timer);
    if (signal) {
      signal.removeEventListener('abort', handleExternalAbort);
    }
  }
}

export async function fetchPlaces(params = {}, options = {}) {
  const searchParams = new URLSearchParams();

  if (typeof params.search === 'string' && params.search.trim()) {
    searchParams.set('search', params.search.trim());
  }
  if (typeof params.city === 'string' && params.city.trim() && params.city !== 'All') {
    searchParams.set('city', params.city.trim());
  }
  if (
    typeof params.category === 'string' &&
    params.category.trim() &&
    params.category !== 'All'
  ) {
    searchParams.set('category', params.category.trim());
  }
  if (typeof params.vibe === 'string' && params.vibe.trim()) {
    searchParams.set('vibe', params.vibe.trim());
  }
  if (params.verifiedOnly) {
    searchParams.set('verified_only', 'true');
  }
  if (typeof params.sortBy === 'string' && params.sortBy.trim()) {
    searchParams.set('sort_by', params.sortBy.trim());
  }
  if (Number.isInteger(params.limit) && params.limit > 0) {
    searchParams.set('limit', String(params.limit));
  }
  if (Number.isInteger(params.offset) && params.offset >= 0) {
    searchParams.set('offset', String(params.offset));
  }

  const queryString = searchParams.toString();
  const path = queryString ? `/api/cafes?${queryString}` : '/api/cafes';
  const payload = await requestJson(path, options);

  if (!payload || typeof payload !== 'object' || !Array.isArray(payload.cafes)) {
    throw new ApiError('Invalid places payload from backend', {
      code: 'INVALID_SCHEMA',
    });
  }

  const places = payload.cafes.map(normalizePlace).filter(Boolean);
  if (payload.cafes.length > 0 && places.length === 0) {
    throw new ApiError('Backend returned invalid place records', {
      code: 'INVALID_SCHEMA',
    });
  }

  return {
    total: typeof payload.total === 'number' ? payload.total : places.length,
    limit: typeof payload.limit === 'number' ? payload.limit : places.length,
    offset: typeof payload.offset === 'number' ? payload.offset : 0,
    places,
  };
}

export async function fetchPlaceById(id, options = {}) {
  if (id == null) {
    throw new ApiError('Place ID is required', { code: 'INVALID_INPUT' });
  }
  const payload = await requestJson(`/api/cafes/${encodeURIComponent(id)}`, options);
  const place = normalizePlace(payload);
  if (!place) {
    throw new ApiError('Invalid place detail payload from backend', {
      code: 'INVALID_SCHEMA',
    });
  }
  return place;
}

export async function fetchCities(options = {}) {
  const payload = await requestJson('/api/cities', options);
  if (!payload || !Array.isArray(payload.cities)) {
    throw new ApiError('Invalid cities payload from backend', {
      code: 'INVALID_SCHEMA',
    });
  }
  return payload.cities.filter((city) => typeof city === 'string' && city.trim());
}

export async function fetchCategories(options = {}) {
  const payload = await requestJson('/api/categories', options);
  if (!payload || !Array.isArray(payload.categories)) {
    throw new ApiError('Invalid categories payload from backend', {
      code: 'INVALID_SCHEMA',
    });
  }
  return payload.categories.filter((cat) => typeof cat === 'string' && cat.trim());
}
