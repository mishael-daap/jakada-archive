import {
  startAuthentication,
  startRegistration,
} from "@simplewebauthn/browser";

const BASE_URL = import.meta.env.VITE_API_URL || "https://jakada-server.onrender.com";

export interface AuthError {
  detail: string;
}

export interface LoginResponse {
  status: string;
  user_id: string;
}

export interface User {
  id: string;
  username: string;
  phone_number: string;
  role: "civilian" | "responder" | "operator";
  is_available: boolean;
  last_lat: number | null;
  last_lng: number | null;
}

export async function registerUser(
  username: string,
  phoneNumber: string
): Promise<string> {
  // Begin registration
  const beginRes = await fetch(`${BASE_URL}/auth/register/begin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, phone_number: phoneNumber }),
  });

  if (!beginRes.ok) {
    const err: AuthError = await beginRes.json();
    throw new Error(err.detail || "Registration failed");
  }

  const options = await beginRes.json();

  // Trigger passkey registration
  let credential;
  try {
    credential = await startRegistration({ optionsJSON: options });
  } catch (e) {
    throw new Error("Passkey registration was cancelled or failed");
  }

  // Complete registration
  const completeRes = await fetch(`${BASE_URL}/auth/register/complete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, credential }),
  });

  if (!completeRes.ok) {
    const err: AuthError = await completeRes.json();
    throw new Error(err.detail || "Registration verification failed");
  }

  const data: LoginResponse = await completeRes.json();
  return data.user_id;
}

export async function loginUser(username: string): Promise<string> {
  // Begin login
  const beginRes = await fetch(`${BASE_URL}/auth/login/begin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username }),
  });

  if (!beginRes.ok) {
    const err: AuthError = await beginRes.json();
    throw new Error(err.detail || "Login failed");
  }

  const options = await beginRes.json();

  // Trigger passkey authentication
  let credential;
  try {
    credential = await startAuthentication({ optionsJSON: options });
  } catch (e) {
    throw new Error("Passkey authentication was cancelled or failed");
  }

  // Complete login
  const completeRes = await fetch(`${BASE_URL}/auth/login/complete`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, credential }),
  });

  if (!completeRes.ok) {
    const err: AuthError = await completeRes.json();
    throw new Error(err.detail || "Login verification failed");
  }

  const data: LoginResponse = await completeRes.json();
  return data.user_id;
}

export async function getCurrentUser(userId: string): Promise<User> {
  const res = await fetch(`${BASE_URL}/users/me`, {
    headers: { "user-id": userId },
  });

  if (!res.ok) {
    throw new Error("Failed to fetch user data");
  }

  return res.json();
}
