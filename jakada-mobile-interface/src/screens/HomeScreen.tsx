import { useState, useEffect, useCallback } from "react";
import { getCurrentUser, type User } from "../api/auth";
import { getMyAlert, type Alert } from "../api/alerts";
import {
  getUserId,
  clearSession,
  getActiveAlertId,
  setActiveAlertId,
  clearActiveAlert,
} from "../utils/storage";
import { useSos } from "../hooks/useSos";
import { useLocationPing } from "../hooks/useLocationPing";
import { LogOut, Shield, User as UserIcon, Bell, AlertCircle, Navigation } from "lucide-react";

interface HomeScreenProps {
  onLogout: () => void;
  onNavigateToMission: () => void;
}

const ALERT_POLL_INTERVAL_MS = 5000;

export default function HomeScreen({ onLogout, onNavigateToMission }: HomeScreenProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Alert state
  const [activeAlert, setActiveAlert] = useState<Alert | null>(null);
  const [checkingAlert, setCheckingAlert] = useState(true);

  // Load user and check for active alert on mount
  useEffect(() => {
    loadUserAndAlert();
  }, []);

  // Poll for alert status when there's an active alert
  useEffect(() => {
    if (!activeAlert) return;

    const interval = setInterval(async () => {
      try {
        const alert = await getMyAlert();
        if (alert) {
          setActiveAlert(alert);
          // If resolved or ignored, clear local storage
          if (alert.status === "resolved" || alert.status === "ignored") {
            clearActiveAlert();
          }
        } else {
          // Alert was cleared
          setActiveAlert(null);
          clearActiveAlert();
        }
      } catch (e) {
        console.error("Failed to poll alert:", e);
      }
    }, ALERT_POLL_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [activeAlert?.id]);

  const loadUserAndAlert = async () => {
    try {
      const userId = getUserId();
      if (!userId) {
        throw new Error("No user session found");
      }

      // Load user data
      const userData = await getCurrentUser(userId);
      setUser(userData);

      // Check for active alert
      const savedAlertId = getActiveAlertId();
      if (savedAlertId) {
        const alert = await getMyAlert();
        if (alert && !["resolved", "ignored"].includes(alert.status)) {
          setActiveAlert(alert);
        } else {
          clearActiveAlert();
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load user");
    } finally {
      setLoading(false);
      setCheckingAlert(false);
    }
  };

  const handleSosSuccess = useCallback((alertId: string) => {
    setActiveAlertId(alertId);
    // Optimistically set active alert
    setActiveAlert({
      id: alertId,
      user_id: getUserId() || "",
      lat: 0,
      lng: 0,
      status: "active",
      triggered_at: new Date().toISOString(),
    });
  }, []);

  const sos = useSos(handleSosSuccess);

  // Enable location pinging for responders so they appear on operator dashboard
  const isResponder = user?.role === "responder";
  useLocationPing(isResponder);

  const handleLogout = () => {
    clearSession();
    clearActiveAlert();
    onLogout();
  };

  // SOS Button handlers
  const handleSosStart = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (activeAlert || sos.loading) return;
    sos.startHolding();
  };

  const handleSosEnd = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    sos.stopHolding();
  };

  // Get status message based on alert status
  const getStatusMessage = () => {
    if (!activeAlert) return "Your location is being monitored. In case of emergency, trigger an SOS alert to notify nearby responders.";
    switch (activeAlert.status) {
      case "pending":
        return "Alert sent. Waiting for operator acknowledgment...";
      case "active":
        return "Alert acknowledged. Help is on the way!";
      case "dispatched":
        return "Responders have been dispatched to your location!";
      case "resolved":
        return "Alert resolved. Stay safe!";
      case "ignored":
        return "Alert cancelled.";
      default:
        return "Alert status: " + activeAlert.status;
    }
  };

  if (loading) {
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
        <div
          style={{
            width: "40px",
            height: "40px",
            border: "3px solid #2A2A2A",
            borderTopColor: "#00E5A0",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
          }}
        />
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#0D0D0D",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <p style={{ color: "#FF4D4D", marginBottom: "16px" }}>
          {error || "Something went wrong"}
        </p>
        <button
          onClick={handleLogout}
          style={{
            padding: "10px 20px",
            backgroundColor: "#00E5A0",
            color: "#000000",
            border: "none",
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Back to Login
        </button>
      </div>
    );
  }

  const isResponderOrOperator = user.role === "responder" || user.role === "operator";
  const hasActiveAlert = activeAlert && !["resolved", "ignored"].includes(activeAlert.status);

  return (
    <div
      style={{
        minHeight: "100vh",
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
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              backgroundColor: "rgba(0, 229, 160, 0.15)",
              border: "1.5px solid #00E5A0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <UserIcon size={20} color="#00E5A0" />
          </div>
          <div>
            <h1
              style={{
                fontSize: "16px",
                fontWeight: 600,
                color: "#FFFFFF",
                margin: 0,
              }}
            >
              {user.username}
            </h1>
            <p
              style={{
                fontSize: "12px",
                color: "#8A8A8A",
                margin: 0,
              }}
            >
              {user.phone_number}
            </p>
          </div>
        </div>

        {/* Role Badge (for responder/operator only) */}
        {isResponderOrOperator && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 12px",
              borderRadius: "20px",
              border: "1px solid #00E5A0",
              backgroundColor: "rgba(0, 229, 160, 0.1)",
            }}
          >
            <Shield size={14} color="#00E5A0" />
            <span
              style={{
                fontSize: "11px",
                fontWeight: 600,
                color: "#00E5A0",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              {user.role}
            </span>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, padding: "24px" }}>
        {/* Status Card */}
        <div
          style={{
            backgroundColor: "#141414",
            border: "1px solid #2A2A2A",
            borderRadius: "12px",
            padding: "16px",
            marginBottom: "16px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginBottom: "12px",
            }}
          >
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                backgroundColor: hasActiveAlert ? "#FF4D4D" : "#00E5A0",
                animation: hasActiveAlert ? "pulse 1.5s ease-in-out infinite" : "none",
              }}
            />
            <span
              style={{
                fontSize: "14px",
                fontWeight: 600,
                color: hasActiveAlert ? "#FF4D4D" : "#00E5A0",
              }}
            >
              {hasActiveAlert ? "SOS Active" : "System Active"}
            </span>
          </div>
          <p
            style={{
              fontSize: "13px",
              color: "#8A8A8A",
              margin: 0,
              lineHeight: 1.5,
            }}
          >
            {getStatusMessage()}
          </p>
        </div>

        {/* Error Banner */}
        {(sos.error || checkingAlert) && (
          <div
            style={{
              backgroundColor: "rgba(255, 77, 77, 0.1)",
              borderLeft: "3px solid #FF4D4D",
              padding: "12px 16px",
              borderRadius: "4px",
              marginBottom: "16px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <AlertCircle size={16} color="#FF4D4D" />
            <p
              style={{
                margin: 0,
                fontSize: "13px",
                color: "#FF4D4D",
              }}
            >
              {sos.error || "Checking alert status..."}
            </p>
          </div>
        )}

        {/* SOS Button Area */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "48px 0",
          }}
        >
          {/* SOS Button Container */}
          <div
            style={{
              position: "relative",
              width: "160px",
              height: "160px",
            }}
            onMouseDown={handleSosStart}
            onMouseUp={handleSosEnd}
            onMouseLeave={handleSosEnd}
            onTouchStart={handleSosStart}
            onTouchEnd={handleSosEnd}
          >
            {/* Progress Ring */}
            {sos.isHolding && (
              <svg
                viewBox="0 0 100 100"
                style={{
                  position: "absolute",
                  inset: 0,
                  transform: "rotate(-90deg)",
                  width: "160px",
                  height: "160px",
                }}
              >
                <circle
                  cx="50"
                  cy="50"
                  r="48"
                  fill="none"
                  stroke="rgba(255, 77, 77, 0.2)"
                  strokeWidth="4"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="48"
                  fill="none"
                  stroke="#FF4D4D"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${sos.progress * 301.59} 301.59`}
                  style={{
                    transition: "stroke-dasharray 50ms linear",
                  }}
                />
              </svg>
            )}

            {/* SOS Button */}
            <button
              disabled={hasActiveAlert || sos.loading || checkingAlert}
              style={{
                width: "140px",
                height: "140px",
                borderRadius: "50%",
                backgroundColor: hasActiveAlert ? "#2A2A2A" : "#FF4D4D",
                border: "none",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                cursor: hasActiveAlert || sos.loading || checkingAlert ? "not-allowed" : "pointer",
                boxShadow: hasActiveAlert
                  ? "none"
                  : "0 0 32px rgba(255, 77, 77, 0.5)",
                transition: "all 150ms ease",
                opacity: hasActiveAlert || sos.loading || checkingAlert ? 0.5 : 1,
                transform: sos.isHolding ? "scale(0.95)" : "scale(1)",
                animation: hasActiveAlert ? "glowPulse 2s ease-in-out infinite" : "none",
                position: "absolute",
                top: "10px",
                left: "10px",
              }}
            >
              {sos.loading ? (
                <div
                  style={{
                    width: "32px",
                    height: "32px",
                    border: "3px solid rgba(255, 255, 255, 0.3)",
                    borderTopColor: "#FFFFFF",
                    borderRadius: "50%",
                    animation: "spin 1s linear infinite",
                  }}
                />
              ) : (
                <>
                  <Bell size={32} color="#FFFFFF" />
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: 700,
                      color: "#FFFFFF",
                    }}
                  >
                    {hasActiveAlert ? "ACTIVE" : "SOS"}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* Button Label */}
          <p
            style={{
              marginTop: "24px",
              fontSize: "13px",
              color: "#8A8A8A",
              textAlign: "center",
            }}
          >
            {hasActiveAlert
              ? "Alert is active - responders notified"
              : sos.loading
              ? "Sending alert..."
              : "Press and hold for 3 seconds"}
          </p>
        </div>

        {/* Alert Details (if active) */}
        {activeAlert && (
          <div
            style={{
              backgroundColor: "#141414",
              border: "1px solid #2A2A2A",
              borderRadius: "12px",
              padding: "16px",
            }}
          >
            <h3
              style={{
                fontSize: "14px",
                fontWeight: 600,
                color: "#FFFFFF",
                margin: "0 0 12px 0",
              }}
            >
              Alert Details
            </h3>
            <div
              style={{
                display: "grid",
                gap: "8px",
                fontSize: "12px",
                color: "#8A8A8A",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Status:</span>
                <span style={{ color: "#00E5A0", textTransform: "capitalize" }}>
                  {activeAlert.status}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Triggered:</span>
                <span>
                  {new Date(activeAlert.triggered_at).toLocaleTimeString()}
                </span>
              </div>
              {activeAlert.lat !== 0 && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Location:</span>
                  <span>
                    {activeAlert.lat.toFixed(4)}, {activeAlert.lng.toFixed(4)}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Responder Mission Button */}
        {isResponder && (
          <button
            onClick={onNavigateToMission}
            style={{
              marginTop: "24px",
              width: "100%",
              padding: "16px 24px",
              backgroundColor: "#00E5A0",
              border: "none",
              borderRadius: "12px",
              color: "#0D0D0D",
              fontSize: "14px",
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            <Navigation size={20} />
            View Mission
          </button>
        )}
      </main>

      {/* Footer / Logout */}
      <footer
        style={{
          backgroundColor: "#141414",
          borderTop: "1px solid #2A2A2A",
          padding: "16px 24px",
        }}
      >
        <button
          onClick={handleLogout}
          style={{
            width: "100%",
            padding: "12px 24px",
            backgroundColor: "transparent",
            border: "1px solid #2A2A2A",
            borderRadius: "8px",
            color: "#FFFFFF",
            fontSize: "14px",
            fontWeight: 500,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            transition: "all 150ms ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "#FF4D4D";
            e.currentTarget.style.color = "#FF4D4D";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "#2A2A2A";
            e.currentTarget.style.color = "#FFFFFF";
          }}
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </footer>

      {/* Keyframes */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 32px rgba(255, 77, 77, 0.5); }
          50% { box-shadow: 0 0 48px rgba(255, 77, 77, 0.8); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
