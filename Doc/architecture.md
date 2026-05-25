# Architecture

## Stack
- Frontend (Mobile): React + Vite + Capacitor (Android)
- Frontend (Web): React + Vite
- Backend: FastAPI (Python)
- Database: Supabase (PostgreSQL)
- Maps: MapLibre (mobile and web)
- Auth: FIDO2 / WebAuthn

## System Structure
- **Mobile App** — used by civilians to trigger SOS alerts and by responders to receive assignments and view mission details
- **Web Dashboard** — used by operators to monitor active alerts, view civilians and responders on a map, and dispatch responders
- **API Server** — FastAPI backend that handles all business logic, alert lifecycle, user management, and real-time updates
- **Database** — Supabase (PostgreSQL) stores users, alerts, operations, and location data

## Repository Structure
- `jakada-mobile-interface` — React + Vite + Capacitor app for civilians and responders (Android)
- `jakada-operator-interface` — React + Vite web dashboard for operators
- `jakada-server` — FastAPI backend serving all clients

## Data Flow
```
Civilian triggers SOS → Mobile App → API Server → Database
                                                 → Operator Dashboard (alert appears on map)

Operator assigns responder → Web Dashboard → API Server → Database
                                                        → Responder Mobile App (push notification)

Responder accepts mission → Mobile App → API Server → Database
                                                    → Civilian Mobile App (status: "Help is on the way")

Incident resolved → Responder Mobile App → API Server → Database
                                                      → All parties (status: resolved)
```

## Core Entities
- **User** — shared base for civilians, operators, and responders (role-based)
- **Alert** — created when a civilian triggers SOS; holds status, location, and timestamps
- **Operation** — links one or more responders to an alert
- **Location** — real-time GPS coordinates for civilians and responders

## Key Decisions
- **Auth:** FIDO2 / WebAuthn — passwordless, fast access suited for emergency scenarios
- **API style:** REST
- **Maps:** MapLibre for both mobile and web — renders civilian and responder markers, 5km radius overlay
- **Real-time updates:** API server pushes status changes to relevant clients (alert status, assignments, location)
- **Role-based access:** Single user model with roles (civilian, operator, responder) controlling access to features

## Constraints
- Android only at launch
- Must support real-time location tracking for both civilians and responders
- Shortest path routing is deferred post-MVP