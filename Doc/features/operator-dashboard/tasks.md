# Tasks: Operator Dashboard

## Phase 1: Setup & Map
- [x] Copy alarm sound to `public/assets/alarm-sound.mp3`
- [x] Create `OperatorMap.tsx` with MapLibre, centered on Plateau State
- [x] Add dark theme basemap style
- [x] Create `DashboardScreen.tsx` main layout (full-screen map)

## Phase 2: Alert Polling & Display
- [x] Create `useAlerts.ts` hook with 3s polling for `/alerts/unassigned`
- [x] Create `AlertMarker.tsx` component
- [x] Add alert markers to map
- [x] Create `useAudioAlarm.ts` hook (play/loop/stop alarm)
- [x] Trigger alarm on new alert detection
- [x] Implement auto-zoom to alert location

## Phase 3: Radius & Responders
- [x] Create `RadiusCircle.tsx` component (5km GeoJSON circle)
- [x] Create `useResponders.ts` hook for nearby responders
- [x] Create `ResponderMarker.tsx` with distinct icon
- [x] Calculate ETAs in `geo.ts` utility

## Phase 4: Alert Details Panel
- [x] Create `AlertDetailsPanel.tsx` slide-out panel
- [x] Display civilian user info
- [x] Display responder list with distance/ETA
- [x] Style panel per dark theme

## Phase 5: Dispatch Actions
- [x] Create `api/operations.ts` with createOperation function
- [x] Add "Assign All Responders" button
- [x] Add individual "Assign" buttons per responder
- [x] On assign: stop alarm, close panel, remove alert marker

## Phase 6: Integration & Polish
- [x] Add role guard to dashboard route (operators only)
- [x] Handle empty states (no alerts, no responders)
- [x] Add loading states
- [ ] Test polling behavior
- [ ] Test alarm sound flow
