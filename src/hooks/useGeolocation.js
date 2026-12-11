import { useCallback, useState } from 'react';

/**
 * status: 'idle' | 'loading' | 'granted' | 'denied' | 'timeout' | 'unavailable' | 'unsupported'
 * position: [lat, lng] once granted (kept in memory only, never persisted).
 * Nothing is requested until `locate()` is called on an explicit user action.
 */
export function useGeolocation() {
  const [state, setState] = useState({
    status: 'geolocation' in navigator ? 'idle' : 'unsupported',
    position: null,
  });

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) return;

    setState((previous) => ({ ...previous, status: 'loading' }));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        setState({ status: 'granted', position: [coords.latitude, coords.longitude] }),
      (error) => {
        let nextStatus = 'unavailable';
        if (error.code === error.PERMISSION_DENIED) nextStatus = 'denied';
        else if (error.code === error.TIMEOUT) nextStatus = 'timeout';

        setState({
          status: nextStatus,
          position: null,
        });
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  }, []);

  return { ...state, locate };
}
