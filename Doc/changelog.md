# Changelog

## 2025-04-13: Fix Mission Screen Incident Marker

**Goal:** Fix the incident marker on the Mission Screen to properly display the alert location on the map alongside the responder's location marker.

**Affected Repos:**
- `jakada-mobile-interface`

**Execution Plan:**
- [x] Diagnose why incident marker was not showing correct location
- [x] Rewrite `IncidentMarker` component to match working `ResponderMarker` pattern
- [x] Separate marker creation effect from position update effect
- [x] Test both markers display correctly (green for responder, red for incident)

**Changes Made:**
- `src/components/IncidentMarker.tsx` - Complete rewrite following the same pattern as `ResponderMarker`
  - Marker is created once when map is ready
  - Position updates via separate effect when lat/lng props change
  - Fixed issue where marker was defaulting to incorrect position

---

## 2025-04-13: Remove Map Zoom Restrictions

**Goal:** Allow users to zoom out as much as they want on both mobile and operator interfaces.

**Affected Repos:**
- `jakada-mobile-interface`
- `jakada-operator-interface`

**Execution Plan:**
- [x] Identify `minZoom: 8` restriction in both map components
- [x] Remove `minZoom: 8` from `MissionMap.tsx`
- [x] Remove `minZoom: 8` from `OperatorMap.tsx`

**Changes Made:**
- `jakada-mobile-interface/src/components/MissionMap.tsx` - Removed `minZoom: 8` constraint
- `jakada-operator-interface/src/components/Map/OperatorMap.tsx` - Removed `minZoom: 8` constraint
- Users can now zoom out to see the entire world on both interfaces

---
