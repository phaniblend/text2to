import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface ConceptCardProps {
  points?: string[];
  analogy?: string;
}

export const ConceptCard: React.FC<ConceptCardProps> = ({
  points = [],
  analogy,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardScale = spring({ frame, fps, config: { damping: 14 } });
  const cardOpacity = interpolate(frame, [0, 12], [0, 1]);

  return (
    <div
      style={{
        transform: `scale(${cardScale})`,
        opacity: cardOpacity,
        background: "rgba(30, 30, 46, 0.95)",
        border: "1px solid #45475a",
        padding: "36px 48px",
        borderRadius: 20,
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.6)",
        maxWidth: 800,
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {analogy && (
        <div
          style={{
            background: "rgba(137, 180, 250, 0.12)",
            borderLeft: "4px solid #89b4fa",
            padding: "16px 20px",
            borderRadius: "0 12px 12px 0",
            marginBottom: 28,
          }}
        >
          <span
            style={{
              fontSize: 13,
              textTransform: "uppercase",
              letterSpacing: 1.2,
              color: "#89b4fa",
              fontWeight: 700,
              display: "block",
              marginBottom: 4,
            }}
          >
            Real-World Analogy
          </span>
          <p style={{ margin: 0, fontSize: 18, color: "#cdd6f4", lineHeight: 1.5 }}>
            {analogy}
          </p>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {points.map((point, index) => {
          const itemDelay = 15 + index * 10;
          const itemProgress = spring({ frame: frame - itemDelay, fps, config: { damping: 12 } });
          const itemOpacity = interpolate(frame, [itemDelay, itemDelay + 10], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          return (
            <div
              key={index}
              style={{
                transform: `translateX(${(1 - itemProgress) * 30}px)`,
                opacity: itemOpacity,
                display: "flex",
                alignItems: "center",
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: "#a6e3a1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#11111b",
                  fontWeight: "bold",
                  fontSize: 14,
                  flexShrink: 0,
                }}
              >
                ✓
              </div>
              <span style={{ fontSize: 20, color: "#cdd6f4", lineHeight: 1.4 }}>
                {point}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};