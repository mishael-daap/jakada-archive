# Feature: Responder Dispatch

## Purpose
Enable operators to assign one or more responders to an SOS alert, creating an Operation. Responders receive assignments and can accept or decline. Civilians see real-time status updates when help is dispatched.

---

## User Flow

### Operator Flow
1. **Operator clicks alert marker** on dashboard
2. **Details panel opens** showing:
   - Civilian user info
   - Responders in 5km radius with ETAs
   - Search bar to find responders by name (any responder, not just 5km)
3. **Operator selects responders** (checkboxes on list items)
4. **Clicks "Dispatch Selected Responders"**
5. **System creates Operation** + assignments for each selected responder
6. **Dashboard updates** to show "Operation Created" state

### Responder Flow
1. **Receives notification** (polls `/operations/pending`)
2. **Opens Missions screen** (new screen - Step 5)
3. **Sees pending assignment** with incident location
4. **Clicks Accept or Decline**
5. **If accepted:** status updates to "Help is on the way" for civilian

### Civilian Flow
1. **Alert triggered** (status: "pending")
2. **After responder accepts** → status: "Help is on the way"
3. **Shows:** number of responders, ETA, current responder status

---

## Rules
- Operator can assign any number of responders (0-N)
- Operator can search for responders by name (search above responder list)
- Responders can accept or decline assignments
- Each assignment has independent status tracking
- Civilians see status update when at least one responder accepts
- Operator dashboard polls every 3 seconds for operation status updates
- Offline detection via `last_seen` timestamp (>60 seconds = offline)
- Operator can reassign responders (cancel existing assignment, create new one)
- If all responders decline, operation status becomes "failed"
- If alert is resolved/ignored while operation active, operation auto-completes

---

## Edge Cases

| Case | Handling |
|------|----------|
| Responder goes offline after assignment | Dashboard shows "offline" badge; operator can reassign |
| Responder declines assignment | Dashboard updates; operator can select alternate |
| All responders decline | Operation status = "failed"; operator must create new |
| Responder assigned to multiple active alerts | Block with error: "Responder already assigned" |
| Alert resolved while responders en route | Operation auto-completes; assignments closed |
| Operator loses connection | Retry polling with exponential backoff |

---

## Acceptance Criteria
- [ ] Operator can search for responders by name
- [ ] Operator can select multiple responders from list
- [ ] Clicking "Dispatch" creates Operation + assignments
- [ ] Dashboard polls and shows operation status updates
- [ ] Offline responders marked with visual indicator
- [ ] Responders see pending assignments via API
- [ ] Responder can accept/decline assignment
- [ ] Civilian sees status "Help is on the way" after first acceptance
- [ ] Operator can reassign responders
- [ ] All edge cases handled gracefully
