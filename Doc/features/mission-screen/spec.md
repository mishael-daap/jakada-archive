# Feature: Mission Screen

## Purpose
Allow responders to view their assigned mission on a full-screen map, see both their location and the incident location simultaneously, and take action to accept, decline, or complete the mission.

---

## User Flow

1. Operator assigns responder → responder receives in-app notification
2. Responder opens Mission screen
3. Map displays with bounds fitted to show both responder (green dot) and incident (red pin)
4. Floating card shows: civilian username, time alert triggered
5. Responder taps "Accept Mission" or "Decline"
6. If accepted, status updates to "accepted"
7. Responder taps "Mark Complete" when done
8. On completion, returns to Home screen

---

## Rules

- Map auto-fits bounds to show responder and incident with 50px padding
- Responder location updates in real-time via GPS
- Incident location is static (from alert)
- Map uses dark theme consistent with operator dashboard
- Accept/Decline buttons shown when status is "pending"
- Complete button shown when status is "accepted" or later
- On decline, clear active operation and return to home
- On complete, clear active operation and return to home

---

## Edge Cases

| Case | Handling |
|------|----------|
| GPS unavailable | Show last known location with warning banner; disable navigation |
| Mission cancelled by operator | In-app notification; clear active operation; return to home |
| Map fails to load | Show error state with retry button |
| Multiple responders assigned | Each sees independent mission view with their own assignment |

---

## Acceptance Criteria

- [ ] Map displays full-screen with dark theme
- [ ] Responder location shown as green dot with accuracy ring
- [ ] Incident location shown as red pin with pulse animation
- [ ] Map fits bounds to show both markers on load
- [ ] Floating card shows civilian username and alert timestamp
- [ ] Accept/Decline buttons functional for pending assignments
- [ ] Complete button functional for active missions
- [ ] On complete, returns to Home screen
- [ ] GPS unavailable warning banner shown when location unavailable
- [ ] Mission cancelled notification handled
