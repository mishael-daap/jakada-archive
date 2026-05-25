# Tasks: Mission Screen

## Phase 1: Map Setup
- [] Add MapLibre dependencies to mobile app (if not present)
- [] Create map container in MissionScreen (full screen, dark theme)
- [] Add responder location marker (green dot with glow)
- [] Add incident location marker (red pin with pulse)

## Phase 2: Fit Bounds & Camera
- [] Get responder location from useLocation hook
- [] Calculate bounding box from responder + incident coordinates
- [] Implement map.fitBounds() with 50px padding
- [] Handle map load - wait for style before fitting bounds

## Phase 3: Floating Details Card
- [] Create floating bottom card overlay
- [] Display civilian username from alert.user
- [] Display alert.created_at timestamp (formatted)
- [] Style per theme (surface background, border, rounded)

## Phase 4: Action Buttons
- [] Move Accept/Decline buttons to floating card
- [] Move Complete button to floating card
- [] Update button states based on assignment status

## Phase 5: Navigation & State Management
- [] Add "onComplete" callback prop to MissionScreen
- [] On Complete, call clearActiveOperation() and navigate to Home
- [] On Decline, clear operation and navigate to Home

## Phase 6: Edge Cases
- [] Add GPS unavailable warning banner
- [] Add operation status polling (detect cancellation)
- [] Add mission cancelled notification handling
- [] Handle map load errors

## Phase 7: Testing
- [ ] Test map renders with both markers
- [ ] Test fit bounds centers both markers
- [ ] Test Accept → Complete flow
- [ ] Test Decline flow
- [ ] Test cancellation notification
- [ ] Test GPS unavailable state
