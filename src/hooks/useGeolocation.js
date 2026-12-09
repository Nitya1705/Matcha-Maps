import { useCallback, useState } from 'react';

/**
 * status: 'idle' | 'loading' | 'granted' | 'denied' | 'unavailable' | 'unsupported'
 * position: [lat, lng] once granted.
 * Nothing is requested until `locate()` is called (i.e. on a user action).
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
      (error) =>
        setState({
          status: error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable',
          position: null,
        }),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  }, []);

  return { ...state, locate };
}
