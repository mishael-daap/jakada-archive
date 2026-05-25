# Feature: Operator Dashboard

## Purpose
Enable operators to monitor active SOS alerts on a map, view nearby responders within a 5km radius, and dispatch responders to incidents.

## User Flow

1. **Operator opens dashboard**
   - Full-screen dark MapLibre map centered on Plateau State
   - No alerts visible initially

2. **New alert arrives**
   - Alarm sound plays (from `Doc/context/alarm-sound.mp3`)
   - Alert marker appears on map at incident location
   - Map zooms to the alert marker
   - 5km radius circle drawn around alert origin
   - Responder markers appear (one for each responder within 5km)

3. **Operator clicks alert marker**
   - Details panel opens showing:
     - Civilian user details (who triggered the alert)
     - List of responders in 5km radius with ETA to incident
     - "Assign All Responders" button
     - Individual "Assign" button on each responder row

4. **Alert filtering**
   - Only alerts without an assigned operator appear on dashboard
   - Once assigned, alert disappears from this view (moves to mission management)

## Rules
- Polling interval: 3 seconds for new alerts and responder positions
- 5km radius is fixed for responder discovery
- Responder markers use distinct icon/color from civilian alert marker
- Alarm sound should loop until operator interacts (clicks the alert or acknowledges)
- Map theme: dark (matches `theme.md`)

## Edge Cases

| Case | Handling |
|------|----------|
| Multiple simultaneous alerts | Show all markers; operator clicks each to view details |
| No responders in 5km radius | Show alert marker but empty responder list in details |
| Alert resolved while viewing | Marker disappears, panel closes with fade notification |
| Operator loses connection | Retry polling with exponential backoff; show offline indicator |

## Acceptance Criteria
- [ ] Dashboard loads with dark MapLibre map centered on Plateau State
- [ ] New alert triggers alarm sound
- [ ] Alert marker appears, map zooms to it, 5km circle drawn
- [ ] Responder markers appear within 5km radius
- [ ] Clicking alert marker opens details panel with user info
- [ ] ETAs calculated and displayed for each responder
- [ ] "Assign All" and individual "Assign" buttons functional
- [ ] Only unattended alerts display on dashboard
- [ ] Polling refreshes data every 3 seconds
- [ ] Responder markers visually distinct from civilian markers
