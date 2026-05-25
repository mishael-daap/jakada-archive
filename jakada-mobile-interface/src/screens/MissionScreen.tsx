import { useState, useEffect, useCallback, useRef } from "react";
import maplibregl from "maplibre-gl";
import { MissionMap } from "../components/MissionMap";
import { ResponderMarker } from "../components/ResponderMarker";
import { IncidentMarker } from "../components/IncidentMarker";
import { useOperations } from "../hooks/useOperations";
import { useLocation } from "../hooks/useLocation";
import {
  setActiveOperationId,
  clearActiveOperation,
} from "../utils/storage";
import {
  MapPin,
  Clock,
  User,
  CheckCircle,
  XCircle,
  Navigation,
  AlertCircle,
  Loader,
} from "lucide-react";

interface MissionScreenProps {
  onComplete: () => void;
}

export default function MissionScreen({ onComplete }: MissionScreenProps) {
  const [map, setMap] = useState<maplibregl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const {
    assignments,
    loading,
    error,
    accept,
    decline,
    updateStatus,
    activeAssignment,
    refetch,
  } = useOperations();

  const location = useLocation();
  const locationFetchedRef = useRef(false);

  // Fetch location on mount
  useEffect(() => {
    if (!locationFetchedRef.current) {
      locationFetchedRef.current = true;
      location.getLocation();
    }
  }, [location]);

  // Get responder position (from GPS or fallback)
  const responderLat = location.lat;
  const responderLng = location.lng;

  // Get incident position from active assignment
  const incidentLat = activeAssignment?.operation?.alert?.lat;
  const incidentLng = activeAssignment?.operation?.alert?.lng;

  // Fit bounds when map loads and when positions change
  useEffect(() => {
    if (!map || !mapLoaded) return;
    if (!responderLat || !responderLng || !incidentLat || !incidentLng) return;

    // Create bounds from responder and incident positions
    const bounds = new maplibregl.LngLatBounds();
    bounds.extend([responderLng, responderLat]);
    bounds.extend([incidentLng, incidentLat]);

    // Fit bounds with 50px padding
    map.fitBounds(bounds, {
      padding: 50,
      maxZoom: 16,
      duration: 500,
    });
  }, [map, mapLoaded, responderLat, responderLng, incidentLat, incidentLng]);

  // Poll for operation status changes (cancellation) every 3 seconds
  useEffect(() => {
    if (!activeAssignment) return;

    const interval = setInterval(async () => {
      await refetch();

      // Check if operation was cancelled
      const updated = assignments.find(
        (a) => a.operation_id === activeAssignment.operation_id
      );
      if (
        updated?.operation?.status === "cancelled" ||
        !updated
      ) {
        setShowCancelModal(true);
        clearActiveOperation();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [activeAssignment, assignments, refetch]);

  const handleMapReady = useCallback((m: maplibregl.Map) => {
    setMap(m);
    setMapLoaded(true);
  }, []);

  const handleAccept = async (assignmentId: string) => {
    setActionLoading(assignmentId);
    try {
      await accept(assignmentId);
      const assignment = assignments.find((a) => a.id === assignmentId);
      if (assignment) {
        setActiveOperationId(assignment.operation_id);
      }
    } catch (e) {
      console.error("Failed to accept:", e);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDecline = async (assignmentId: string) => {
    setActionLoading(assignmentId);
    try {
      await decline(assignmentId);
      clearActiveOperation();
      onComplete();
    } catch (e) {
      console.error("Failed to decline:", e);
    } finally {
      setActionLoading(null);
    }
  };

  const handleStatusUpdate = async (
    assignmentId: string,
    status: "en_route" | "on_scene" | "completed"
  ) => {
    setActionLoading(assignmentId);
    try {
      await updateStatus(assignmentId, status);
      if (status === "completed") {
        clearActiveOperation();
        onComplete();
      }
    } catch (e) {
      console.error("Failed to update status:", e);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusDisplay = (status: string) => {
    const displays: Record<string, { label: string; color: string }> = {
      pending: { label: "Pending", color: "#FFA500" },
      accepted: { label: "Accepted", color: "#00E5A0" },
      declined: { label: "Declined", color: "#FF4D4D" },
      en_route: { label: "En Route", color: "#00E5A0" },
      on_scene: { label: "On Scene", color: "#00E5A0" },
      completed: { label: "Completed", color: "#4A4A4A" },
    };
    return displays[status] || { label: status, color: "#8A8A8A" };
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Show loading state
  if (loading && !activeAssignment) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#0D0D0D",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Loader size={40} color="#00E5A0" />
      </div>
    );
  }

  // Show empty state if no active/pending assignments
  const pendingAssignments = assignments.filter((a) => a.status === "pending");

  if (!activeAssignment && pendingAssignments.length === 0) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#0D0D0D",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 24px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            backgroundColor: "rgba(0, 229, 160, 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "16px",
          }}
        >
          <CheckCircle size={32} color="#00E5A0" />
        </div>
        <h3
          style={{
            fontSize: "16px",
            fontWeight: 600,
            color: "#FFFFFF",
            margin: "0 0 8px 0",
          }}
        >
          No Active Missions
        </h3>
        <p
          style={{
            fontSize: "14px",
            color: "#8A8A8A",
            margin: 0,
            maxWidth: "280px",
          }}
        >
          You have no pending assignments. New missions will appear here when
          an operator assigns you to an alert.
        </p>
        <button
          onClick={onComplete}
          style={{
            marginTop: "24px",
            padding: "12px 24px",
            backgroundColor: "#00E5A0",
            border: "none",
            borderRadius: "8px",
            color: "#0D0D0D",
            fontSize: "14px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "#0D0D0D",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <header
        style={{
          backgroundColor: "#141414",
          borderBottom: "1px solid #2A2A2A",
          padding: "16px 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Navigation size={24} color="#00E5A0" />
          <h1
            style={{
              fontSize: "18px",
              fontWeight: 600,
              color: "#FFFFFF",
              margin: 0,
            }}
          >
            Mission
          </h1>
        </div>
        {activeAssignment && (
          <span
            style={{
              padding: "4px 12px",
              backgroundColor: `${getStatusDisplay(activeAssignment.status).color}20`,
              border: `1px solid ${getStatusDisplay(activeAssignment.status).color}`,
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: 500,
              color: getStatusDisplay(activeAssignment.status).color,
            }}
          >
            {getStatusDisplay(activeAssignment.status).label}
          </span>
        )}
      </header>

      {/* Map Container */}
      <div style={{ flex: 1, position: "relative" }}>
        <MissionMap onMapReady={handleMapReady} />

        {mapLoaded && responderLat && responderLng && (
          <ResponderMarker
            map={map}
            lat={responderLat}
            lng={responderLng}
          />
        )}

        {mapLoaded && incidentLat && incidentLng && (
          <IncidentMarker map={map} lat={incidentLat} lng={incidentLng} />
        )}

        {/* GPS Unavailable Warning */}
        {location.error && (
          <div
            style={{
              position: "absolute",
              top: "16px",
              left: "16px",
              right: "16px",
              backgroundColor: "rgba(255, 165, 0, 0.15)",
              border: "1px solid #FFA500",
              borderRadius: "8px",
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              zIndex: 5,
            }}
          >
            <AlertCircle size={16} color="#FFA500" />
            <span style={{ fontSize: "13px", color: "#FFA500" }}>
              GPS unavailable. Showing last known location.
            </span>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div
            style={{
              position: "absolute",
              top: location.error ? "70px" : "16px",
              left: "16px",
              right: "16px",
              backgroundColor: "rgba(255, 77, 77, 0.1)",
              borderLeft: "3px solid #FF4D4D",
              borderRadius: "4px",
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              zIndex: 5,
            }}
          >
            <AlertCircle size={16} color="#FF4D4D" />
            <p style={{ margin: 0, fontSize: "13px", color: "#FF4D4D" }}>
              {error}
            </p>
          </div>
        )}

        {/* Floating Details Card */}
        {activeAssignment && (
          <div
            style={{
              position: "absolute",
              bottom: "24px",
              left: "16px",
              right: "16px",
              backgroundColor: "#141414",
              border: "1px solid #2A2A2A",
              borderRadius: "16px",
              padding: "20px",
              zIndex: 5,
            }}
          >
            {/* Incident Info */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "12px",
              }}
            >
              <MapPin size={20} color="#FF4D4D" />
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: 600,
                  color: "#FFFFFF",
                }}
              >
                SOS Alert
              </span>
            </div>

            {/* Civilian Info */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "8px",
              }}
            >
              <User size={16} color="#8A8A8A" />
              <span style={{ fontSize: "14px", color: "#FFFFFF" }}>
                {activeAssignment.operation.alert.user?.username || "Unknown"}
              </span>
            </div>

            {/* Timestamp */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "16px",
              }}
            >
              <Clock size={16} color="#8A8A8A" />
              <span style={{ fontSize: "13px", color: "#8A8A8A" }}>
                {formatTimestamp(activeAssignment.operation.alert.triggered_at || new Date().toISOString())}
              </span>
            </div>

            {/* Location Coordinates */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                marginBottom: "16px",
              }}
            >
              <MapPin size={16} color="#8A8A8A" />
              <span style={{ fontSize: "13px", color: "#8A8A8A" }}>
                {incidentLat?.toFixed(6)}, {incidentLng?.toFixed(6)}
              </span>
            </div>

            {/* Action Buttons */}
            <div style={{ display: "flex", gap: "12px" }}>
              {/* Pending: Accept/Decline */}
              {activeAssignment.status === "pending" && (
                <>
                  <button
                    onClick={() => handleAccept(activeAssignment.id)}
                    disabled={actionLoading === activeAssignment.id}
                    style={{
                      flex: 1,
                      padding: "14px 24px",
                      backgroundColor: "#00E5A0",
                      border: "none",
                      borderRadius: "10px",
                      color: "#0D0D0D",
                      fontSize: "14px",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                    }}
                  >
                    {actionLoading === activeAssignment.id ? (
                      <Loader size={18} />
                    ) : (
                      <>
                        <CheckCircle size={18} />
                        Accept Mission
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleDecline(activeAssignment.id)}
                    disabled={actionLoading === activeAssignment.id}
                    style={{
                      flex: 1,
                      padding: "14px 24px",
                      backgroundColor: "transparent",
                      border: "1px solid #FF4D4D",
                      borderRadius: "10px",
                      color: "#FF4D4D",
                      fontSize: "14px",
                      fontWeight: 500,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                    }}
                  >
                    {actionLoading === activeAssignment.id ? (
                      <Loader size={18} />
                    ) : (
                      <>
                        <XCircle size={18} />
                        Decline
                      </>
                    )}
                  </button>
                </>
              )}

              {/* Accepted: Start Navigation */}
              {activeAssignment.status === "accepted" && (
                <button
                  onClick={() =>
                    handleStatusUpdate(activeAssignment.id, "en_route")
                  }
                  disabled={actionLoading === activeAssignment.id}
                  style={{
                    flex: 1,
                    padding: "14px 24px",
                    backgroundColor: "#00E5A0",
                    border: "none",
                    borderRadius: "10px",
                    color: "#0D0D0D",
                    fontSize: "14px",
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                  }}
                >
                  {actionLoading === activeAssignment.id ? (
                    <Loader size={18} />
                  ) : (
                    <>
                      <Navigation size={18} />
                      Start Navigation
                    </>
                  )}
                </button>
              )}

              {/* En Route: Arrived at Scene */}
              {activeAssignment.status === "en_route" && (
                <button
                  onClick={() =>
                    handleStatusUpdate(activeAssignment.id, "on_scene")
                  }
                  disabled={actionLoading === activeAssignment.id}
                  style={{
                    flex: 1,
                    padding: "14px 24px",
                    backgroundColor: "#00E5A0",
                    border: "none",
                    borderRadius: "10px",
                    color: "#0D0D0D",
                    fontSize: "14px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {actionLoading === activeAssignment.id
                    ? "Updating..."
                    : "Arrived at Scene"}
                </button>
              )}

              {/* On Scene: Complete Mission */}
              {(activeAssignment.status === "on_scene" ||
                activeAssignment.status === "en_route") && (
                <button
                  onClick={() =>
                    handleStatusUpdate(activeAssignment.id, "completed")
                  }
                  disabled={actionLoading === activeAssignment.id}
                  style={{
                    flex: 1,
                    padding: "14px 24px",
                    backgroundColor: "transparent",
                    border: "1px solid #4A4A4A",
                    borderRadius: "10px",
                    color: "#8A8A8A",
                    fontSize: "14px",
                    fontWeight: 500,
                    cursor: "pointer",
                  }}
                >
                  {actionLoading === activeAssignment.id
                    ? "Completing..."
                    : "Complete Mission"}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Pending Assignments List (when no active assignment) */}
        {!activeAssignment && pendingAssignments.length > 0 && (
          <div
            style={{
              position: "absolute",
              bottom: "24px",
              left: "16px",
              right: "16px",
              backgroundColor: "#141414",
              border: "1px solid #2A2A2A",
              borderRadius: "16px",
              padding: "20px",
              zIndex: 5,
              maxHeight: "50vh",
              overflow: "auto",
            }}
          >
            <h2
              style={{
                fontSize: "16px",
                fontWeight: 600,
                color: "#FFFFFF",
                margin: "0 0 16px 0",
              }}
            >
              New Assignment{pendingAssignments.length > 1 ? "s" : ""}
            </h2>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {pendingAssignments.map((assignment) => (
                <div
                  key={assignment.id}
                  style={{
                    backgroundColor: "#0D0D0D",
                    borderRadius: "12px",
                    padding: "16px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "12px",
                    }}
                  >
                    <AlertCircle size={16} color="#FF4D4D" />
                    <span
                      style={{
                        fontSize: "14px",
                        fontWeight: 500,
                        color: "#FFFFFF",
                      }}
                    >
                      SOS Alert
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "8px",
                    }}
                  >
                    <User size={14} color="#8A8A8A" />
                    <span style={{ fontSize: "13px", color: "#8A8A8A" }}>
                      {assignment.operation.alert.user?.username || "Unknown"}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      marginBottom: "16px",
                    }}
                  >
                    <MapPin size={14} color="#8A8A8A" />
                    <span style={{ fontSize: "13px", color: "#8A8A8A" }}>
                      {assignment.operation.alert.lat.toFixed(4)},{" "}
                      {assignment.operation.alert.lng.toFixed(4)}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: "12px" }}>
                    <button
                      onClick={() => handleAccept(assignment.id)}
                      disabled={actionLoading === assignment.id}
                      style={{
                        flex: 1,
                        padding: "12px 20px",
                        backgroundColor: "#00E5A0",
                        border: "none",
                        borderRadius: "8px",
                        color: "#0D0D0D",
                        fontSize: "14px",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                      }}
                    >
                      {actionLoading === assignment.id ? (
                        <Loader size={16} />
                      ) : (
                        <>
                          <CheckCircle size={16} />
                          Accept
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleDecline(assignment.id)}
                      disabled={actionLoading === assignment.id}
                      style={{
                        flex: 1,
                        padding: "12px 20px",
                        backgroundColor: "transparent",
                        border: "1px solid #FF4D4D",
                        borderRadius: "8px",
                        color: "#FF4D4D",
                        fontSize: "14px",
                        fontWeight: 500,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                      }}
                    >
                      {actionLoading === assignment.id ? (
                        <Loader size={16} />
                      ) : (
                        <>
                          <XCircle size={16} />
                          Decline
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mission Cancelled Modal */}
      {showCancelModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
            padding: "24px",
          }}
        >
          <div
            style={{
              backgroundColor: "#141414",
              border: "1px solid #2A2A2A",
              borderRadius: "16px",
              padding: "24px",
              maxWidth: "320px",
              textAlign: "center",
            }}
          >
            <AlertCircle size={48} color="#FF4D4D" style={{ marginBottom: "16px" }} />
            <h3
              style={{
                fontSize: "18px",
                fontWeight: 600,
                color: "#FFFFFF",
                margin: "0 0 8px 0",
              }}
            >
              Mission Cancelled
            </h3>
            <p
              style={{
                fontSize: "14px",
                color: "#8A8A8A",
                margin: "0 0 24px 0",
              }}
            >
              This mission has been cancelled by the operator.
            </p>
            <button
              onClick={() => {
                setShowCancelModal(false);
                onComplete();
              }}
              style={{
                width: "100%",
                padding: "14px 24px",
                backgroundColor: "#00E5A0",
                border: "none",
                borderRadius: "10px",
                color: "#0D0D0D",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Return to Home
            </button>
          </div>
        </div>
      )}

      {/* CSS Animations */}
      <style>{`
        @keyframes responderPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.2); opacity: 0.5; }
        }
        @keyframes incidentPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }
        @keyframes incidentRipple {
          0% { transform: scale(0.8); opacity: 1; }
          100% { transform: scale(2); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
