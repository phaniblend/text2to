import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface CodeBlockMockupProps {
  language?: string;
  code: string;
}

export const CodeBlockMockup: React.FC<CodeBlockMockupProps> = ({
  language = "tsx",
  code,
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
        background: "#181825",
        borderRadius: 12,
        width: 580,
        boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
        border: "1px solid #313244",
        overflow: "hidden",
        fontFamily: "Consolas, 'Fira Code', 'Courier New', monospace",
      }}
    >
      <div
        style={{
          background: "#11111b",
          padding: "10px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid #313244",
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#f38ba8", display: "inline-block" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#f9e2af", display: "inline-block" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#a6e3a1", display: "inline-block" }} />
        </div>
        <span style={{ color: "#6c7086", fontSize: 12, textTransform: "uppercase" }}>{language}</span>
      </div>
      <pre
        style={{
          margin: 0,
          padding: 24,
          color: "#cdd6f4",
          fontSize: 15,
          lineHeight: 1.6,
          whiteSpace: "pre-wrap",
        }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
};