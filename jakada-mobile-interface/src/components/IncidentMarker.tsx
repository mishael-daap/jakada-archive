import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";

interface IncidentMarkerProps {
  map: maplibregl.Map | null;
  lat: number;
  lng: number;
}

export function IncidentMarker({ map, lat, lng }: IncidentMarkerProps) {
  const markerRef = useRef<maplibregl.Marker | null>(null);

  useEffect(() => {
    if (!map) return;

    // Create marker element - red pin with pulse animation
    const el = document.createElement("div");
    el.style.width = "28px";
    el.style.height = "28px";
    el.style.backgroundColor = "#FF4D4D";
    el.style.borderRadius = "50%";
    el.style.border = "3px solid white";
    el.style.boxShadow = "0 0 0 4px rgba(255, 77, 77, 0.3), 0 0 20px rgba(255, 77, 77, 0.8)";
    el.style.position = "relative";

    // Add pulsing ring
    const ring = document.createElement("div");
    ring.style.position = "absolute";
    ring.style.inset = "-10px";
    ring.style.border = "2px solid rgba(255, 77, 77, 0.4)";
    ring.style.borderRadius = "50%";
    ring.style.animation = "incidentRipple 2s ease-out infinite";
    el.appendChild(ring);

    const marker = new maplibregl.Marker({ element: el, anchor: "center" })
      .setLngLat([lng, lat])
      .addTo(map);

    markerRef.current = marker;

    return () => {
      marker.remove();
      markerRef.current = null;
    };
  }, [map]);

  // Update position when coordinates change
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setLngLat([lng, lat]);
    }
  }, [lat, lng]);

  return null;
}
