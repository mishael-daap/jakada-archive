# Technical Plan: Mission Screen

## Components

### Mobile App (jakada-mobile-interface)
- **Modified:** `screens/MissionScreen.tsx` - full-screen map layout with fit bounds
- **New:** MapLibre map component showing responder + incident markers
- **Modified:** `useOperations.ts` - add polling for operation status changes (cancellation)
- **New:** Map bounds calculation utility

---

## API Endpoints (Existing - No Backend Changes)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/operations/pending` | GET | Fetch responder's assignments |
| `/assignments/{id}/accept` | POST | Accept mission |
| `/assignments/{id}/decline` | POST | Decline mission |
| `/assignments/{id}/status` | PATCH | Update to completed |
| `/operations/{id}` | GET | Poll for operation status |

---

## Map Implementation

- Library: MapLibre GL JS (already in operator dashboard)
- Style: Dark theme matching operator dashboard (`#0D0D0D` background)
- Responder marker: Green dot (`#00E5A0`) with glow ring
- Incident marker: Red pin (`#FF4D4D`) with pulse animation
- Fit bounds: MapLibre `fitBounds()` with 50px padding

---

## Flow

```
Responder opens MissionScreen
  ↓
Check for active/pending assignment
  ↓
If active:
  - Fetch operation details
  - Get responder location from useLocation hook
  - Calculate bounds: responder position + incident position
  - Call map.fitBounds(bounds, { padding: 50 })
  ↓
Render map with both markers
  ↓
Floating card with Accept/Decline/Complete buttons
  ↓
Poll every 3s for operation status (detect cancellation)
```

---

## Dependencies

- `maplibre-gl` - Map rendering (already in operator dashboard)
- `useLocation` hook - GPS position (already exists)
- `useOperations` hook - Operations API (already exists)

---

## Storage Keys (Existing)

- `jakada_active_operation_id` - Track responder's current operation
