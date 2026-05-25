import { useState, useCallback } from "react";

interface LocationState {
  lat: number | null;
  lng: number | null;
  loading: boolean;
  error: string | null;
}

interface UseLocationReturn extends LocationState {
  getLocation: () => Promise<{ lat: number; lng: number } | null>;
  clearError: () => void;
}

export function useLocation(): UseLocationReturn {
  const [state, setState] = useState<LocationState>({
    lat: null,
    lng: null,
    loading: false,
    error: null,
  });

  const getLocation = useCallback(async (): Promise<{
    lat: number;
    lng: number;
  } | null> => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      // Use browser's native geolocation API (works in web and mobile)
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
        });
      });

      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      setState({
        lat,
        lng,
        loading: false,
        error: null,
      });

      return { lat, lng };
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to get location";
      setState((prev) => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
      return null;
    }
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  return {
    ...state,
    getLocation,
    clearError,
  };
}
