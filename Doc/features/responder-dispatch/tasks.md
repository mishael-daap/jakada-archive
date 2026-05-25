# Tasks: Responder Dispatch

## Phase 1: Backend - Database
- [x] Create migration: `operations` table
- [x] Create migration: `operation_assignments` table
- [x] Add `operation_id` to `alerts` table (included in operations migration)
- [x] Add `last_seen` to `users` table (already exists)

## Phase 2: Backend - API
- [x] Create `routers/operations.py`
- [x] Implement POST /operations (create operation + assignments)
- [x] Implement GET /operations/{id}
- [x] Implement GET /operations/active
- [x] Implement POST /operations/{id}/cancel
- [x] Implement GET /operations/pending (for responders) - in operations router
- [x] Implement POST /assignments/{id}/accept - in operations router
- [x] Implement POST /assignments/{id}/decline - in operations router
- [x] Implement PATCH /assignments/{id}/status - in operations router
- [x] Update `routers/location.py` to update `last_seen` on position report (already done)
- [ ] Update `routers/alerts.py` to include operation status in response

## Phase 3: Operator Dashboard - UI Updates
- [x] Modify `AlertDetailsPanel.tsx` - add search input for responders
- [x] Add multi-select checkboxes to responder list
- [x] Add "Dispatch Selected" button
- [x] Create `useOperations.ts` hook (poll /operations/active)
- [x] Update `useResponders.ts` - add offline detection (last_seen > 60s)
- [x] Show operation status in alert panel
- [x] Add visual indicator for offline responders
- [x] Add reassign functionality (cancel + create new)

## Phase 4: Mobile App - Mission Screen
- [x] Create `api/operations.ts` - wrapper for operations endpoints
- [x] Create `useOperations.ts` hook (poll /operations/pending)
- [x] Create `MissionScreen.tsx` - show pending assignments
- [x] Add Accept/Decline buttons
- [x] Update `HomeScreen.tsx` - show alert status updates from operation
- [x] Add storage helpers for active operation

## Phase 5: Testing
- [ ] Test creating operation with multiple responders
- [ ] Test responder accept/decline flow
- [ ] Test civilian status updates
- [ ] Test offline detection
- [ ] Test reassign functionality
- [ ] Test edge cases (all decline, alert resolved mid-operation)
