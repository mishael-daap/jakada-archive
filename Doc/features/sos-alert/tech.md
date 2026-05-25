# Technical Plan: SOS Alert

## Mobile Changes

### New Files
- `src/api/alerts.ts` - Wrapper for alert endpoints
- `src/hooks/useLocation.ts` - GPS location hook with Capacitor Geolocation
- `src/hooks/useSos.ts` - SOS trigger logic with retry mechanism

### Modified Files
- `src/screens/HomeScreen.tsx` - Add SOS button logic, active alert state, polling

## API Endpoints (Existing)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/alerts/trigger` | POST | Create new alert with lat/lng |
| `/alerts/mine` | GET | Get current user's active alert |

## Data Model

```typescript
interface Alert {
  id: string;
  status: "pending" | "active" | "dispatched" | "resolved" | "ignored";
  lat: number;
  lng: number;
  triggered_at: string;
}
```

## Flow

```
HomeScreen Mount
  ↓
Check localStorage for active_alert_id
  ↓
Fetch /alerts/mine to verify status
  ↓
If active → Show "Alert Active" state
If none → Show SOS button

User presses SOS button
  ↓
Start 3-second timer with visual progress
  ↓
If released early → Cancel, reset
  ↓
On 3s complete:
  - Request location permission
  - Get GPS coordinates
  - Call POST /alerts/trigger
  - Retry up to 3 times on failure
  ↓
Success → Save alert_id, update UI to "Active" state
Failure → Show error, reset button

Active State Polling (every 5s)
  ↓
GET /alerts/mine
  ↓
If status changed → Update UI
If resolved/ignored → Clear localStorage, reset UI
```

## Dependencies

- `@capacitor/geolocation` - GPS access
- `@capacitor/haptics` - Haptic feedback

## Storage Keys

- `jakada_active_alert_id` - Persist active alert across sessions

## Constants

```typescript
const SOS_HOLD_DURATION_MS = 3000;
const SOS_RETRY_COUNT = 3;
const SOS_RETRY_DELAY_MS = 1000;
const ALERT_POLL_INTERVAL_MS = 5000;
```

## Notes

- Location must be fetched before each trigger (not cached)
- Polling stops when alert is resolved
- SOS button disabled during active alert
