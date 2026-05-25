# Feature: SOS Alert

## Purpose
Enable civilians to trigger emergency alerts via a 3-second press-and-hold gesture, sending their GPS location to operators in real-time.

## User Flow

1. **Civilian on HomeScreen**
2. **Press and hold SOS button for 3 seconds**
   - Visual feedback: button scales down and shows progress
   - Haptic feedback at start and on trigger
3. **On 3-second completion:**
   - Get GPS location
   - Call `POST /alerts/trigger` with lat/lng
   - Retry up to 3 times on network failure
4. **Success:**
   - Button changes to "ACTIVE" state (pulsing red)
   - Status text shows "Help is on the way"
   - Prevent duplicate alerts (check `GET /alerts/mine` on screen load)
5. **Failure (after 3 retries):**
   - Show error banner: "Failed to send alert. Please try again."
   - Reset button to default state

## Rules

- One active alert per user (backend enforces this, UI should check on load)
- Location permission required before trigger
- 3-second hold is fixed duration (configurable in constants)
- No confirmation dialog - immediate trigger after hold
- Stay on HomeScreen, update UI to show active alert state
- Active alert state persists until alert is resolved/ignored

## Edge Cases

| Case | Handling |
|------|----------|
| User releases before 3 seconds | Cancel trigger, reset to default |
| Location permission denied | Show error: "Location access required for SOS" |
| Network fails after 3 retries | Show retry button, error message |
| User already has active alert | Show "Alert already active" state on load |
| App killed/reopened with active alert | Fetch status via `/alerts/mine`, restore UI state |

## Acceptance Criteria

- [ ] Press and hold for 3 seconds triggers alert
- [ ] GPS location captured and sent to backend
- [ ] Visual progress feedback during hold
- [ ] Haptic feedback on trigger (Capacitor)
- [ ] Retries 3 times on network failure
- [ ] Shows error after failed retries
- [ ] Prevents duplicate alerts
- [ ] Persists active alert state across app restarts
- [ ] Updates UI to show "Help is on the way" status
