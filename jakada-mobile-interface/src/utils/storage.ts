const USER_ID_KEY = "jakada_user_id";
const USERNAME_KEY = "jakada_username";
const ACTIVE_ALERT_ID_KEY = "jakada_active_alert_id";
const ACTIVE_OPERATION_ID_KEY = "jakada_active_operation_id";

export function getUserId(): string | null {
  return localStorage.getItem(USER_ID_KEY);
}

export function setUserId(userId: string): void {
  localStorage.setItem(USER_ID_KEY, userId);
}

export function clearUserId(): void {
  localStorage.removeItem(USER_ID_KEY);
}

export function getUsername(): string | null {
  return localStorage.getItem(USERNAME_KEY);
}

export function setUsername(username: string): void {
  localStorage.setItem(USERNAME_KEY, username);
}

export function clearUsername(): void {
  localStorage.removeItem(USERNAME_KEY);
}

export function clearSession(): void {
  clearUserId();
  clearUsername();
  clearActiveOperation();
}

export function isAuthenticated(): boolean {
  return getUserId() !== null;
}

// Active Alert persistence
export function getActiveAlertId(): string | null {
  return localStorage.getItem(ACTIVE_ALERT_ID_KEY);
}

export function setActiveAlertId(alertId: string): void {
  localStorage.setItem(ACTIVE_ALERT_ID_KEY, alertId);
}

export function clearActiveAlert(): void {
  localStorage.removeItem(ACTIVE_ALERT_ID_KEY);
}

// Active Operation persistence (for responders)
export function getActiveOperationId(): string | null {
  return localStorage.getItem(ACTIVE_OPERATION_ID_KEY);
}

export function setActiveOperationId(operationId: string): void {
  localStorage.setItem(ACTIVE_OPERATION_ID_KEY, operationId);
}

export function clearActiveOperation(): void {
  localStorage.removeItem(ACTIVE_OPERATION_ID_KEY);
}
