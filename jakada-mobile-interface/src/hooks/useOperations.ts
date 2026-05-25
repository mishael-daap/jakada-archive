import { useState, useEffect, useCallback } from "react";
import {
  getPendingAssignments,
  getMyActiveAssignment,
  acceptAssignment,
  declineAssignment,
  updateAssignmentStatus,
  type OperationAssignment,
} from "../api/operations";

const POLL_INTERVAL_MS = 5000;

interface UseOperationsReturn {
  assignments: OperationAssignment[];
  loading: boolean;
  error: string | null;
  accept: (assignmentId: string) => Promise<void>;
  decline: (assignmentId: string) => Promise<void>;
  updateStatus: (
    assignmentId: string,
    status: "en_route" | "on_scene" | "completed"
  ) => Promise<void>;
  refetch: () => Promise<void>;
  activeAssignment: OperationAssignment | null;
}

export function useOperations(): UseOperationsReturn {
  const [assignments, setAssignments] = useState<OperationAssignment[]>([]);
  const [activeAssignment, setActiveAssignment] = useState<OperationAssignment | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAssignments = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch both pending assignments and active assignment
      const [pendingData, activeData] = await Promise.all([
        getPendingAssignments(),
        getMyActiveAssignment(),
      ]);
      setAssignments(pendingData);
      setActiveAssignment(activeData);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch assignments");
    } finally {
      setLoading(false);
    }
  }, []);

  // Poll for assignments
  useEffect(() => {
    fetchAssignments();
    const interval = setInterval(fetchAssignments, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchAssignments]);

  const accept = useCallback(
    async (assignmentId: string) => {
      await acceptAssignment(assignmentId);
      await fetchAssignments();
    },
    [fetchAssignments]
  );

  const decline = useCallback(
    async (assignmentId: string) => {
      await declineAssignment(assignmentId);
      await fetchAssignments();
    },
    [fetchAssignments]
  );

  const updateStatus = useCallback(
    async (
      assignmentId: string,
      status: "en_route" | "on_scene" | "completed"
    ) => {
      await updateAssignmentStatus(assignmentId, status);
      await fetchAssignments();
    },
    [fetchAssignments]
  );

  return {
    assignments,
    loading,
    error,
    accept,
    decline,
    updateStatus,
    refetch: fetchAssignments,
    activeAssignment,
  };
}
