import { isAuthenticated } from "./storage";

export type AuthGuardResult =
  | { authenticated: true }
  | { authenticated: false; reason: string };

export function checkAuthGuard(): AuthGuardResult {
  if (!isAuthenticated()) {
    return { authenticated: false, reason: "No active session" };
  }

  return { authenticated: true };
}

export function requireAuth(): void {
  const result = checkAuthGuard();

  if (!result.authenticated) {
    throw new Error(`Auth required: ${result.reason}`);
  }
}
