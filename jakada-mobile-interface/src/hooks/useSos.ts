import { useState, useCallback, useRef, useEffect } from "react";
// MOBILE ONLY: Import Capacitor Haptics for vibration feedback on physical devices
// import { Haptics } from "@capacitor/haptics";
import { triggerAlert } from "../api/alerts";

const SOS_HOLD_DURATION_MS = 3000;
const SOS_RETRY_COUNT = 3;
const SOS_RETRY_DELAY_MS = 1000;

interface UseSosReturn {
  isHolding: boolean;
  progress: number;
  loading: boolean;
  error: string | null;
  startHolding: () => void;
  stopHolding: () => void;
  clearError: () => void;
}

export function useSos(
  onSuccess: (alertId: string) => void
): UseSosReturn {
  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const holdStartTimeRef = useRef<number | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isCompleteRef = useRef(false);

  // Animation loop for progress
  const updateProgress = useCallback(() => {
    if (!holdStartTimeRef.current || isCompleteRef.current) return;

    const elapsed = Date.now() - holdStartTimeRef.current;
    const newProgress = Math.min(elapsed / SOS_HOLD_DURATION_MS, 1);
    setProgress(newProgress);

    if (newProgress < 1) {
      animationFrameRef.current = requestAnimationFrame(updateProgress);
    } else {
      // Complete - trigger SOS
      isCompleteRef.current = true;
      setIsHolding(false);
      executeSosTrigger();
    }
  }, []);

  const executeSosTrigger = async () => {
    setLoading(true);
    setError(null);

    let lastError: Error | null = null;

    for (let attempt = 0; attempt < SOS_RETRY_COUNT; attempt++) {
      try {
        // Get location - WEB VERSION: Uses browser's native geolocation API
        // This works for testing in web browsers
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
          });
        });

        // MOBILE ONLY: Use Capacitor Geolocation for better native integration on Android
        // UNCOMMENT FOR MOBILE BUILD:
        // const { Geolocation } = await import("@capacitor/geolocation");
        // const permission = await Geolocation.requestPermissions();
        // if (permission.location !== "granted") {
        //   throw new Error("Location access required for SOS");
        // }
        // const position = await Geolocation.getCurrentPosition({
        //   enableHighAccuracy: true,
        //   timeout: 10000,
        // });

        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        // Trigger the alert
        const alertId = await triggerAlert(lat, lng);

        // MOBILE ONLY: Success haptic feedback - brief vibration to confirm alert sent
        // UNCOMMENT FOR MOBILE BUILD:
        // await Haptics.notification({ type: "success" });

        setLoading(false);
        setProgress(0);
        onSuccess(alertId);
        return;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));

        // Wait before retry (except on last attempt)
        if (attempt < SOS_RETRY_COUNT - 1) {
          await new Promise((resolve) => setTimeout(resolve, SOS_RETRY_DELAY_MS));
        }
      }
    }

    // All retries failed

    // MOBILE ONLY: Error haptic feedback - stronger vibration to indicate failure
    // UNCOMMENT FOR MOBILE BUILD:
    // await Haptics.notification({ type: "error" });

    setLoading(false);
    setProgress(0);
    setError(lastError?.message || "Failed to send alert. Please try again.");
  };

  const startHolding = useCallback(async () => {
    if (loading) return;

    // MOBILE ONLY: Haptic feedback when user starts holding the SOS button
    // Provides tactile confirmation on physical devices
    // UNCOMMENT FOR MOBILE BUILD:
    // await Haptics.impact({ style: "heavy" });

    holdStartTimeRef.current = Date.now();
    isCompleteRef.current = false;
    setIsHolding(true);
    setProgress(0);
    setError(null);

    animationFrameRef.current = requestAnimationFrame(updateProgress);
  }, [loading, updateProgress]);

  const stopHolding = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    // Only reset if not already complete
    if (!isCompleteRef.current) {
      setIsHolding(false);
      setProgress(0);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return {
    isHolding,
    progress,
    loading,
    error,
    startHolding,
    stopHolding,
    clearError,
  };
}
