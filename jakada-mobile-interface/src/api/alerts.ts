import { getUserId } from "../utils/storage";

const BASE_URL =
  import.meta.env.VITE_API_URL || "https://jakada-server.onrender.com";

export interface Alert {
  id: string;
  user_id: string;
  lat: number;
  lng: number;
  status: "pending" | "active" | "dispatched" | "resolved" | "ignored";
  triggered_at: string;
  resolved_at?: string;
}

export interface TriggerAlertResponse {
  status: string;
  alert_id: string;
}

export interface GetMyAlertResponse {
  alert: Alert | null;
}

export async function triggerAlert(lat: number, lng: number): Promise<string> {
  const userId = getUserId();
  if (!userId) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(`${BASE_URL}/alerts/trigger`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "user-id": userId,
    },
    body: JSON.stringify({ lat, lng }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to trigger alert");
  }

  const data: TriggerAlertResponse = await res.json();
  return data.alert_id;
}

export async function getMyAlert(): Promise<Alert | null> {
  const userId = getUserId();
  if (!userId) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(`${BASE_URL}/alerts/mine`, {
    headers: {
      "user-id": userId,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to fetch alert");
  }

  const data: GetMyAlertResponse = await res.json();
  return data.alert;
}
