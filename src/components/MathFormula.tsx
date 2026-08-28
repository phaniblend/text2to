import React, { useMemo } from "react";
import katex from "katex";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface MathFormulaProps {
  latex: string;
  explanation?: string;
}

export const MathFormula: React.FC<MathFormulaProps> = ({ latex, explanation }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({ frame, fps, config: { damping: 14, mass: 0.8 } });
  const opacity = interpolate(frame, [0, 15], [0, 1]);

  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: true,
        throwOnError: false,
      });
    } catch {
      return latex;
    }
  }, [latex]);

  return (
    <div
      style={{
        transform: `scale(${scale})`,
        opacity,
        background: "rgba(30, 30, 46, 0.95)",
        border: "1px solid #45475a",
        padding: "40px 60px",
        borderRadius: 20,
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.7)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        maxWidth: 900,
      }}
    >
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css"
      />
      <div
        style={{
          fontSize: 48,
          color: "#cdd6f4",
          marginBottom: explanation ? 24 : 0,
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {explanation && (
        <p
          style={{
            margin: 0,
            fontSize: 22,
            color: "#a6adc8",
            fontFamily: "system-ui, -apple-system, sans-serif",
            textAlign: "center",
            maxWidth: 700,
            lineHeight: 1.5,
          }}
        >
          {explanation}
        </p>
      )}
    </div>
  );
};