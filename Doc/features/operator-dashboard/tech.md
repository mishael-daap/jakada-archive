# Technical Plan: Operator Dashboard

## New Files

| File | Purpose |
|------|---------|
| `src/components/Map/OperatorMap.tsx` | Main map component with MapLibre |
| `src/components/Map/AlertMarker.tsx` | Custom alert marker component |
| `src/components/Map/ResponderMarker.tsx` | Custom responder marker |
| `src/components/Map/RadiusCircle.tsx` | 5km radius circle layer |
| `src/components/AlertDetailsPanel.tsx` | Slide-out panel for alert details |
| `src/hooks/useAlerts.ts` | Polling hook for alerts data |
| `src/hooks/useResponders.ts` | Polling hook for responder locations |
| `src/hooks/useAudioAlarm.ts` | Hook to play/loop alarm sound |
| `src/utils/geo.ts` | Distance/ETA calculation utilities |
| `src/api/operations.ts` | API for creating operations (assign responders) |

## Modified Files

| File | Changes |
|------|---------|
| `src/screens/DashboardScreen.tsx` | Main dashboard screen, compose map and panels |
| `src/App.tsx` | Route for `/dashboard` (operator-only) |

## API Endpoints (New/Existing)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/alerts/unassigned` | GET | Get all alerts without assigned operator |
| `/responders/nearby` | GET | Get responders within radius of lat/lng |
| `/operations` | POST | Create operation (assign responders to alert) |
| `/users/:id` | GET | Get user details |

## Data Models

```typescript
interface Alert {
  id: string;
  user_id: string;
  status: "pending" | "active" | "dispatched" | "resolved" | "ignored";
  lat: number;
  lng: number;
  triggered_at: string;
  operator_id?: string;
}

interface Responder {
  id: string;
  user_id: string;
  username: string;
  lat: number;
  lng: number;
  status: "available" | "busy" | "offline";
  distance_km: number;
  eta_minutes: number;
}

interface User {
  id: string;
  username: string;
  phone: string;
  role: "civilian" | "operator" | "responder";
}

interface OperationCreate {
  alert_id: string;
  responder_ids: string[];
}
```

## Map Configuration

```typescript
const MAP_CONFIG = {
  center: [9.8965, 8.8583], // Plateau State (Jos area)
  zoom: 10,
  style: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json", // Dark theme
  minZoom: 8,
  maxZoom: 18
};

const RADIUS_KM = 5;
const POLL_INTERVAL_MS = 3000;
```

## Flow

```
Dashboard Mount
  ↓
Load MapLibre map centered on Plateau State
  ↓
Start polling /alerts/unassigned every 3s
  ↓
New alert detected?
  ↓ YES
Play alarm sound (loop)
Add alert marker to map
Zoom map to alert location
Draw 5km radius circle
Fetch responders within 5km via /responders/nearby
Add responder markers
  ↓
Operator clicks alert marker
  ↓
Open AlertDetailsPanel
Fetch user details for alert.user_id
Display:
  - Civilian info
  - Responder list with ETAs
  - Assign buttons
  ↓
Operator clicks "Assign" or "Assign All"
  ↓
POST /operations with alert_id + responder_ids
Stop alarm sound
Remove alert from map
Panel closes
```

## Dependencies

- `maplibre-gl` - Already installed (same as mobile)
- No new packages needed

## Constants

```typescript
const PLATEAU_CENTER: [number, number] = [9.8965, 8.8583];
const RADIUS_KM = 5;
const POLL_INTERVAL_MS = 3000;
const ALARM_SOUND_PATH = "/assets/alarm-sound.mp3";
```

## Notes

- Map style: Use CartoDB Dark Matter (free, matches theme)
- ETAs calculated using Haversine distance + average speed (40km/h for responders)
- Alarm sound should be copied from `Doc/context/alarm-sound.mp3` to public assets
- Role guard: Only `operator` role can access dashboard (redirect civilians/responders)
