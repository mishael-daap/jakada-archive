# Technical Plan: Auth

## Components

### Mobile (`jadada-mobile-interface/`)
- `AuthScreen` - Combined login/register screen with toggle
- `HomeScreen` - Civilian home with conditional role badge
- `auth.ts` - API wrapper for auth endpoints using `@simplewebauthn/browser`
- `storage.ts` - Persist session data (user_id, username)
- Auth guard - Check session on app launch

### Operator Dashboard (`jakada-operator-interface/`)
- `LoginScreen` - Login only (no registration toggle)
- `Dashboard` - Operator interface (existing)
- Update `auth.ts` - Add role check after login
- Auth guard - Check session and role on app launch

### Backend (minimal changes)
- `/auth/login/complete` - Return user role in response (may already be available via users table)
- No new endpoints needed (registration already exists)

## API Endpoints (Existing)
- `POST /auth/register/begin` - Start registration
- `POST /auth/register/complete` - Complete registration
- `POST /auth/login/begin` - Start login
- `POST /auth/login/complete` - Complete login
- `GET /users/me` - Get current user details (including role)

## Data Model (Existing)
```python
User {
  id: uuid
  username: string
  phone_number: string
  role: enum["civilian", "responder", "operator"]
  is_available: boolean
  last_lat: float
  last_lng: float
}
```

## Mobile Flow
```
App Launch
  ↓
Check localStorage for user_id
  ↓
Has session? → HomeScreen (fetch role via /users/me, show badge if not civilian)
  ↓
No session? → AuthScreen
              ↓
        [Login Tab]          [Register Tab]
        Username input       Username + Phone input
              ↓                    ↓
        /auth/login/*       /auth/register/*
              ↓                    ↓
        Save user_id         Save user_id
        Go to HomeScreen     Go to Login Tab
```

## Operator Dashboard Flow
```
App Launch
  ↓
Check localStorage for user_id
  ↓
Has session? → GET /users/me → role === "operator"? → Dashboard
              ↓ role !== "operator"
              Logout + Show error
  ↓
No session? → LoginScreen
              ↓
        Username input
              ↓
        /auth/login/*
              ↓
        GET /users/me
              ↓
        role === "operator"? → Dashboard
        role !== "operator"? → "Access denied: Operators only" + Logout
```

## Notes
- Use `@simplewebauthn/browser` for WebAuthn operations
- Store minimal data in localStorage: `user_id`, `username`
- Role display is read-only from `/users/me` response
- Session persistence relies on localStorage presence of `user_id`
