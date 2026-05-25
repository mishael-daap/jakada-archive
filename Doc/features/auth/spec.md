# Feature: Auth

## Purpose
Enable passwordless authentication via FIDO2/WebAuthn for all users (civilians, responders, operators) on mobile and web platforms.

## User Flow

### Mobile Registration
1. User opens app, sees login screen with "Create Account" option
2. Taps "Create Account", enters username and phone number
3. System validates uniqueness, triggers passkey registration prompt
4. User completes biometric/device PIN setup
5. Account created with role="civilian"
6. User shown confirmation, navigated to login screen

### Mobile Login
1. User opens app (already logged in → civilian home screen)
2. If logged out: sees login screen with username input
3. Enters username, system triggers passkey authentication prompt
4. User authenticates with biometric/device PIN
5. Redirected to civilian home screen
6. If user is responder or operator, role badge displayed on home screen

### Operator Dashboard Login
1. User sees login screen (username input only, no registration option)
2. Enters username, system triggers passkey authentication prompt
3. On successful authentication:
   - If role is "operator" → operator dashboard loads
   - If role is "civilian" or "responder" → "Access denied: Operators only" error shown, login fails

### Logout (Both Platforms)
1. User taps logout button
2. Session cleared, user returned to login screen

## Rules
- Usernames must be unique across the system
- Phone numbers must be unique across the system
- Registration creates role="civilian" only
- Role changes take effect on next login
- Operators on mobile see civilian interface (no operator features)
- Civilians cannot access operator dashboard (rejected at login)

## Edge Cases
- **Device doesn't support passkeys:** Show error "Your device doesn't support passkey authentication. Please update your device or use a supported browser."
- **Registration interrupted (user cancels biometric prompt):** Return to registration form, allow retry
- **Login interrupted (user cancels biometric prompt):** Return to login form, allow retry
- **User not found on login:** Show "User not found" error
- **Network failure during auth:** Show network error, allow retry
- **Username/phone already exists:** Show validation error before triggering passkey

## Acceptance Criteria
- [ ] Mobile user can register with username + phone + passkey
- [ ] Mobile user can login with username + passkey
- [ ] Mobile user stays logged in across app restarts
- [ ] Mobile logout clears session and returns to login
- [ ] Mobile home screen shows role badge for responders/operators only
- [ ] Operator dashboard allows login only (no registration UI)
- [ ] Operator dashboard rejects civilians with proper error message
- [ ] Both platforms handle passkey cancellation gracefully
- [ ] Both platforms handle unsupported devices gracefully
