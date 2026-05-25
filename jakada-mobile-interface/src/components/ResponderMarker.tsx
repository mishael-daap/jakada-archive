import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";

interface ResponderMarkerProps {
  map: maplibregl.Map | null;
  lat: number;
  lng: number;
}

export function ResponderMarker({ map, lat, lng }: ResponderMarkerProps) {
  const markerRef = useRef<maplibregl.Marker | null>(null);

  useEffect(() => {
    if (!map) return;

    // Create marker element - green dot with glow ring
    const el = document.createElement("div");
    el.style.width = "20px";
    el.style.height = "20px";
    el.style.backgroundColor = "#00E5A0";
    el.style.borderRadius = "50%";
    el.style.border = "3px solid white";
    el.style.boxShadow = "0 0 0 4px rgba(0, 229, 160, 0.3), 0 0 20px rgba(0, 229, 160, 0.8)";
    el.style.position = "relative";

    // Add accuracy ring
    const ring = document.createElement("div");
    ring.style.position = "absolute";
    ring.style.inset = "-6px";
    ring.style.border = "2px solid rgba(0, 229, 160, 0.4)";
    ring.style.borderRadius = "50%";
    ring.style.animation = "responderPulse 2s ease-out infinite";
    el.appendChild(ring);

    const marker = new maplibregl.Marker({ element: el, anchor: "center" })
      .setLngLat([lng, lat])
      .addTo(map);

    markerRef.current = marker;

    return () => {
      marker.remove();
      markerRef.current = null;
    };
  }, [map, lat, lng]);

  // Update position when coordinates change
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setLngLat([lng, lat]);
    }
  }, [lat, lng]);

  return null;
}
