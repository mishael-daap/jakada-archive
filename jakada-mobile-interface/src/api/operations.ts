import { getUserId } from "../utils/storage";

const BASE_URL =
  import.meta.env.VITE_API_URL || "https://jakada-server.onrender.com";

export interface OperationAssignment {
  id: string;
  operation_id: string;
  responder_id: string;
  status: "pending" | "accepted" | "declined" | "en_route" | "on_scene" | "completed";
  responded_at: string | null;
  eta_minutes: number | null;
  operation: {
    id: string;
    alert_id: string;
    status: string;
    alert: {
      id: string;
      lat: number;
      lng: number;
      status: string;
      triggered_at: string;
      user: {
        username: string;
        phone_number: string;
      };
    };
  };
}

export interface PendingAssignmentsResponse {
  assignments: OperationAssignment[];
}

export interface ActiveAssignmentResponse {
  assignment: OperationAssignment | null;
}

export async function getPendingAssignments(): Promise<OperationAssignment[]> {
  const userId = getUserId();
  if (!userId) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(`${BASE_URL}/operations/pending`, {
    headers: {
      "user-id": userId,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to fetch assignments");
  }

  const data: PendingAssignmentsResponse = await res.json();
  return data.assignments || [];
}

export async function getMyActiveAssignment(): Promise<OperationAssignment | null> {
  const userId = getUserId();
  if (!userId) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(`${BASE_URL}/operations/my-active`, {
    headers: {
      "user-id": userId,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to fetch active assignment");
  }

  const data: ActiveAssignmentResponse = await res.json();
  return data.assignment;
}

export async function acceptAssignment(assignmentId: string): Promise<void> {
  const userId = getUserId();
  if (!userId) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(
    `${BASE_URL}/operations/assignments/${assignmentId}/accept`,
    {
      method: "POST",
      headers: {
        "user-id": userId,
      },
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to accept assignment");
  }
}

export async function declineAssignment(assignmentId: string): Promise<void> {
  const userId = getUserId();
  if (!userId) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(
    `${BASE_URL}/operations/assignments/${assignmentId}/decline`,
    {
      method: "POST",
      headers: {
        "user-id": userId,
      },
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to decline assignment");
  }
}

export async function updateAssignmentStatus(
  assignmentId: string,
  status: "en_route" | "on_scene" | "completed"
): Promise<void> {
  const userId = getUserId();
  if (!userId) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(
    `${BASE_URL}/operations/assignments/${assignmentId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "user-id": userId,
      },
      body: JSON.stringify({ status }),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to update status");
  }
}

export interface Operation {
  id: string;
  alert_id: string;
  status: string;
  alert: {
    id: string;
    lat: number;
    lng: number;
    status: string;
    user: {
      username: string;
      phone_number: string;
    };
  };
}

export async function getOperation(operationId: string): Promise<Operation> {
  const userId = getUserId();
  if (!userId) {
    throw new Error("Not authenticated");
  }

  const res = await fetch(`${BASE_URL}/operations/${operationId}`, {
    headers: {
      "user-id": userId,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to fetch operation");
  }

  return res.json();
}
