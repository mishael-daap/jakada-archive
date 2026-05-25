# Tasks: Auth

## Phase 1: Mobile Auth Module
- [ ] Create `src/api/auth.ts` with register and login functions
- [ ] Create `src/utils/storage.ts` for session persistence (getUserId, setUserId, clearUserId, etc.)
- [ ] Create `src/utils/guards.ts` for auth checking (isAuthenticated)

## Phase 2: Mobile AuthScreen
- [ ] Create AuthScreen component with login/register toggle UI
- [ ] Implement username input for login
- [ ] Implement username + phone inputs for register
- [ ] Wire up registration API flow (begin → passkey prompt → complete)
- [ ] Wire up login API flow (begin → passkey prompt → complete)
- [ ] Add validation error handling (duplicate username/phone, user not found)
- [ ] Add loading states during API calls

## Phase 3: Mobile HomeScreen
- [ ] Create HomeScreen component with basic civilian layout
- [ ] Fetch user data via `/users/me` on mount
- [ ] Conditionally show role badge for responders and operators
- [ ] Add logout button that clears session and returns to AuthScreen

## Phase 4: Mobile App Integration
- [ ] Update App.tsx to check for session on launch
- [ ] Route to AuthScreen or HomeScreen based on session state
- [ ] Test session persistence across app restarts

## Phase 5: Operator Dashboard LoginScreen
- [ ] Create LoginScreen component (login only, no registration)
- [ ] Implement username input
- [ ] Wire up login API flow with role check
- [ ] Show "Access denied: Operators only" error for non-operators
- [ ] Add loading states during API calls

## Phase 6: Operator Dashboard Auth Guard
- [ ] Create auth guard for dashboard access
- [ ] Check session on app launch
- [ ] Verify role is "operator" via `/users/me`
- [ ] Auto-logout and show error if not operator
- [ ] Add logout functionality

## Phase 7: Testing
- [ ] Test mobile registration → login flow end-to-end
- [ ] Test session persistence across app restarts
- [ ] Test civilian login on operator dashboard rejection
- [ ] Test operator login on operator dashboard success
- [ ] Test responder login on mobile (shows role badge)
- [ ] Test operator login on mobile (shows role badge, civilian interface)
- [ ] Test logout on both platforms
