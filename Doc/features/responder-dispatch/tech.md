# Technical Plan: Responder Dispatch

## Components

### Backend (jakada-server)
- **New router:** `routers/operations.py`
- **Models:** Operation, OperationAssignment (database tables)
- **Services:** OperationService, AssignmentService

### Operator Dashboard (jakada-operator-interface)
- **Modified:** `AlertDetailsPanel.tsx` - add search, multi-select, dispatch button
- **New hook:** `useOperations.ts` - poll for operation status
- **Modified:** `useResponders.ts` - add offline detection

### Mobile App (jakada-mobile-interface)
- **New screen:** `MissionScreen.tsx` - show pending assignments
- **New hook:** `useOperations.ts` - poll for pending assignments
- **New API:** `api/operations.ts` - accept/decline endpoints

---

## API Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/operations` | POST | operator | Create operation + assignments |
| `/operations/{id}` | GET | any | Get operation details |
| `/operations/active` | GET | operator | List active operations for dashboard |
| `/operations/{id}/cancel` | POST | operator | Cancel operation |
| `/operations/pending` | GET | responder | Get responder's pending assignments |
| `/assignments/{id}/accept` | POST | responder | Accept assignment |
| `/assignments/{id}/decline` | POST | responder | Decline assignment |
| `/assignments/{id}/status` | PATCH | responder | Update status (en_route, on_scene, etc.) |

---

## Data Model

### Operation Table
```sql
id: uuid PRIMARY KEY
alert_id: uuid REFERENCES alerts(id)
operator_id: uuid REFERENCES users(id)
status: enum ('pending_dispatch', 'active', 'completed', 'cancelled', 'failed')
created_at: timestamp
completed_at: timestamp
```

### OperationAssignment Table
```sql
id: uuid PRIMARY KEY
operation_id: uuid REFERENCES operations(id)
responder_id: uuid REFERENCES users(id)
status: enum ('pending', 'accepted', 'declined', 'en_route', 'on_scene', 'completed')
responded_at: timestamp
eta_minutes: int
```

### Alert Status Extension
Add to alerts table: `operation_id: uuid REFERENCES operations(id)`

---

## Flow

```
Operator selects responders → clicks Dispatch
  ↓
POST /operations {alert_id, responder_ids[]}
  ↓
Create Operation (status: pending_dispatch)
Create Assignment for each responder (status: pending)
Link alert → operation_id
  ↓
Dashboard polls GET /operations/active
Responder app polls GET /operations/pending
  ↓
Responder clicks Accept
POST /assignments/{id}/accept
  ↓
Update assignment status → accepted
If first acceptance → update alert status → "Help is on the way"
  ↓
Dashboard + Civilian app poll and see updates
```

---

## Dependencies
- No new packages needed
- Reuses existing polling pattern (3s interval)
- Reuses existing MapLibre components

---

## Storage Keys (Mobile)
- `jakada_active_operation_id` - Track responder's current operation
