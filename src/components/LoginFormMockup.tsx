import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface LoginFormMockupProps {
  activeField?: "email" | "password" | "none";
  buttonState?: "idle" | "loading" | "success";
}

export const LoginFormMockup: React.FC<LoginFormMockupProps> = ({
  activeField = "none",
  buttonState = "idle",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({ frame, fps, config: { damping: 12 } });
  const opacity = interpolate(frame, [0, 15], [0, 1]);

  return (
    <div
      style={{
        transform: `scale(${scale})`,
        opacity,
        background: "#1e1e2e",
        padding: 40,
        borderRadius: 16,
        width: 480,
        boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        color: "#fff",
      }}
    >
      <h3 style={{ margin: "0 0 24px", color: "#cdd6f4", fontSize: 24 }}>Account Login</h3>

      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 14, color: "#a6adc8", display: "block", marginBottom: 6 }}>
          Email Address
        </label>
        <div
          style={{
            padding: "12px 16px",
            background: "#11111b",
            borderRadius: 8,
            border: activeField === "email" ? "2px solid #89b4fa" : "1px solid #313244",
            color: activeField === "email" ? "#cdd6f4" : "#6c7086",
            fontSize: 15,
          }}
        >
          developer@example.com
        </div>
      </div>

      <div style={{ marginBottom: 24 }}>
        <label style={{ fontSize: 14, color: "#a6adc8", display: "block", marginBottom: 6 }}>
          Password
        </label>
        <div
          style={{
            padding: "12px 16px",
            background: "#11111b",
            borderRadius: 8,
            border: activeField === "password" ? "2px solid #89b4fa" : "1px solid #313244",
            color: activeField === "password" ? "#cdd6f4" : "#6c7086",
            fontSize: 15,
          }}
        >
          ••••••••••••
        </div>
      </div>

      <button
        type="button"
        style={{
          width: "100%",
          padding: "14px",
          borderRadius: 8,
          border: "none",
          background: buttonState === "success" ? "#a6e3a1" : "#89b4fa",
          color: "#11111b",
          fontWeight: 700,
          fontSize: 16,
        }}
      >
        {buttonState === "loading"
          ? "Authenticating..."
          : buttonState === "success"
          ? "Authenticated ✓"
          : "Sign In"}
      </button>
    </div>
  );
};