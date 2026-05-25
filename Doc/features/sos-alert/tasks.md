# Tasks: SOS Alert

## Phase 1: API Layer
- [x] Create `src/api/alerts.ts` with triggerAlert and getMyAlert functions
- [x] Define Alert TypeScript interfaces
- [x] Test API functions manually

## Phase 2: Location Hook
- [x] Install @capacitor/geolocation
- [x] Create `src/hooks/useLocation.ts` hook
- [x] Handle permission denied error
- [x] Return { lat, lng, error, loading } from hook

## Phase 3: SOS Hook
- [x] Install @capacitor/haptics
- [x] Create `src/hooks/useSos.ts` hook
- [x] Implement 3-second press-and-hold timer
- [x] Implement retry logic (3 attempts)
- [x] Trigger haptic feedback on start and completion
- [x] Return { isHolding, progress, triggerSos, error, loading }

## Phase 4: Active Alert Persistence
- [x] Add active_alert_id to storage.ts
- [x] Create helpers: getActiveAlertId, setActiveAlertId, clearActiveAlert
- [x] Test persistence across reloads

## Phase 5: HomeScreen Updates
- [x] Check for active alert on mount
- [x] Poll /alerts/mine every 5 seconds when active
- [x] Add SOS button with press-and-hold behavior
- [x] Add visual progress indicator during hold
- [x] Show "Active" state when alert is triggered
- [x] Show status text updates ("Help is on the way", "Resolved", etc.)
- [x] Add error banner for failures
- [x] Disable SOS button when alert is active

## Phase 6: Testing
- [ ] Test press-and-hold timing
- [ ] Test location permission flow
- [ ] Test successful alert trigger
- [ ] Test retry behavior (simulate network failure)
- [ ] Test duplicate prevention
- [ ] Test persistence across app restart
- [ ] Verify haptic feedback works on Android
