import { useState } from "react";
import { registerUser, loginUser } from "../api/auth";
import { setUserId } from "../utils/storage";
import { User, Lock, Phone, Loader2 } from "lucide-react";

interface AuthScreenProps {
  onAuthSuccess: () => void;
}

type Tab = "login" | "register";

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [activeTab, setActiveTab] = useState<Tab>("login");
  const [username, setUsername] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setUsername("");
    setPhoneNumber("");
    setError(null);
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    resetForm();
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!username.trim() || !phoneNumber.trim()) {
        throw new Error("Please fill in all fields");
      }

      const userId = await registerUser(username.trim(), phoneNumber.trim());
      setUserId(userId);
      setUsername(username.trim());

      // Switch to login after successful registration
      resetForm();
      setActiveTab("login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!username.trim()) {
        throw new Error("Please enter your username");
      }

      const userId = await loginUser(username.trim());
      setUserId(userId);
      setUsername(username.trim());
      onAuthSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#0D0D0D",
        display: "flex",
        flexDirection: "column",
        padding: "24px",
      }}
    >
      {/* Header */}
      <div style={{ marginTop: "48px", marginBottom: "32px" }}>
        <h1
          style={{
            fontSize: "28px",
            fontWeight: 700,
            color: "#FFFFFF",
            margin: 0,
            marginBottom: "8px",
          }}
        >
          Welcome to Jakada
        </h1>
        <p
          style={{
            fontSize: "14px",
            color: "#8A8A8A",
            margin: 0,
          }}
        >
          Sign in to access emergency services
        </p>
      </div>

      {/* Tab Switcher */}
      <div
        style={{
          display: "flex",
          backgroundColor: "#141414",
          borderRadius: "8px",
          padding: "4px",
          marginBottom: "24px",
        }}
      >
        <button
          onClick={() => handleTabChange("login")}
          style={{
            flex: 1,
            padding: "10px 20px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: activeTab === "login" ? "#00E5A0" : "transparent",
            color: activeTab === "login" ? "#000000" : "#8A8A8A",
            fontSize: "14px",
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 150ms ease",
          }}
        >
          Login
        </button>
        <button
          onClick={() => handleTabChange("register")}
          style={{
            flex: 1,
            padding: "10px 20px",
            borderRadius: "6px",
            border: "none",
            backgroundColor:
              activeTab === "register" ? "#00E5A0" : "transparent",
            color: activeTab === "register" ? "#000000" : "#8A8A8A",
            fontSize: "14px",
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 150ms ease",
          }}
        >
          Register
        </button>
      </div>

      {/* Form */}
      <form
        onSubmit={activeTab === "login" ? handleLogin : handleRegister}
        style={{ display: "flex", flexDirection: "column", gap: "16px" }}
      >
        {/* Username Input */}
        <div>
          <label
            style={{
              display: "block",
              fontSize: "14px",
              fontWeight: 500,
              color: "#8A8A8A",
              marginBottom: "6px",
            }}
          >
            Username
          </label>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              backgroundColor: "#1A1A1A",
              border: "1px solid #2A2A2A",
              borderRadius: "8px",
              padding: "10px 14px",
              transition: "border-color 150ms ease",
            }}
          >
            <User size={20} color="#8A8A8A" />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              disabled={loading}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#FFFFFF",
                fontSize: "14px",
                fontFamily: "inherit",
              }}
            />
          </div>
        </div>

        {/* Phone Input (Register only) */}
        {activeTab === "register" && (
          <div>
            <label
              style={{
                display: "block",
                fontSize: "14px",
                fontWeight: 500,
                color: "#8A8A8A",
                marginBottom: "6px",
              }}
            >
              Phone Number
            </label>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                backgroundColor: "#1A1A1A",
                border: "1px solid #2A2A2A",
                borderRadius: "8px",
                padding: "10px 14px",
                transition: "border-color 150ms ease",
              }}
            >
              <Phone size={20} color="#8A8A8A" />
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Enter your phone number"
                disabled={loading}
                style={{
                  flex: 1,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "#FFFFFF",
                  fontSize: "14px",
                  fontFamily: "inherit",
                }}
              />
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div
            style={{
              backgroundColor: "rgba(255, 77, 77, 0.1)",
              borderLeft: "3px solid #FF4D4D",
              padding: "12px 16px",
              borderRadius: "4px",
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: "13px",
                color: "#FF4D4D",
              }}
            >
              {error}
            </p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: "8px",
            padding: "12px 24px",
            backgroundColor: loading ? "#00C896" : "#00E5A0",
            color: "#000000",
            border: "none",
            borderRadius: "8px",
            fontSize: "14px",
            fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            opacity: loading ? 0.7 : 1,
            transition: "all 150ms ease",
          }}
        >
          {loading ? (
            <>
              <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />
              {activeTab === "login" ? "Signing in..." : "Creating account..."}
            </>
          ) : (
            <>
              <Lock size={18} />
              {activeTab === "login" ? "Sign In with Passkey" : "Create Account"}
            </>
          )}
        </button>
      </form>

      {/* Info Text */}
      <div style={{ marginTop: "auto", paddingTop: "24px" }}>
        <p
          style={{
            fontSize: "12px",
            color: "#8A8A8A",
            textAlign: "center",
            margin: 0,
            lineHeight: 1.5,
          }}
        >
          {activeTab === "login"
            ? "Sign in using your device's biometric authentication or passkey."
            : "Create an account using your device's biometric authentication. You'll be able to sign in after registration."}
        </p>
      </div>

      {/* Keyframes for loader */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
