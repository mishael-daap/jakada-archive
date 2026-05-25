import { useEffect, useRef, useCallback } from "react";
import { Geolocation } from "@capacitor/geolocation";

const PING_INTERVAL_MS = 10000; // Ping every 10 seconds
const BASE_URL = import.meta.env.VITE_API_URL || "https://jakada-server.onrender.com";

/**
 * Hook for responders to continuously ping their location to the server.
 * This makes them visible on the operator dashboard.
 */
export function useLocationPing(isEnabled: boolean) {
  const userId = localStorage.getItem("jakada_user_id");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const pingLocation = useCallback(async () => {
    if (!userId) return;

    try {
      // Get current position
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });

      const { latitude: lat, longitude: lng } = position.coords;

      // Send ping to server
      const res = await fetch(`${BASE_URL}/location/ping`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "user-id": userId,
        },
        body: JSON.stringify({ lat, lng }),
      });

      if (!res.ok) {
        console.error("Failed to ping location:", await res.text());
      }
    } catch (err) {
      // Silently fail - don't interrupt user experience
      console.error("Location ping error:", err);
    }
  }, [userId]);

  useEffect(() => {
    if (!isEnabled || !userId) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Ping immediately on mount
    pingLocation();

    // Set up interval
    intervalRef.current = setInterval(pingLocation, PING_INTERVAL_MS);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isEnabled, userId, pingLocation]);
}
