import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface FunctionGraphProps {
  functionType?: "x_squared" | "linear" | "sine";
  xRange?: [number, number];
  showIntegralArea?: boolean;
  rectanglesCount?: number;
  curveLabel?: string;
}

export const FunctionGraph: React.FC<FunctionGraphProps> = ({
  functionType = "x_squared",
  xRange = [0, 4],
  showIntegralArea = true,
  rectanglesCount = 8,
  curveLabel = "f(x) = x²",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterScale = spring({ frame, fps, config: { damping: 14 } });
  const curveProgress = interpolate(frame, [10, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rectsProgress = interpolate(frame, [35, 65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const svgWidth = 750;
  const svgHeight = 420;
  const padding = { top: 40, right: 50, bottom: 60, left: 70 };
  const graphW = svgWidth - padding.left - padding.right;
  const graphH = svgHeight - padding.top - padding.bottom;

  const [xMin, xMax] = xRange;
  const getY = (x: number): number => {
    switch (functionType) {
      case "sine":
        return Math.sin(x) * 2 + 2;
      case "linear":
        return 0.8 * x + 1;
      case "x_squared":
      default:
        return (x * x) / 4;
    }
  };

  const yMax = Math.max(getY(xMax), getY(xMin), 4.5);
  const toSvgX = (x: number) => padding.left + ((x - xMin) / (xMax - xMin)) * graphW;
  const toSvgY = (y: number) => padding.top + graphH - (y / yMax) * graphH;

  const pointsCount = 60;
  const curvePoints: [number, number][] = [];
  for (let i = 0; i <= pointsCount * curveProgress; i++) {
    const x = xMin + (i / pointsCount) * (xMax - xMin);
    const y = getY(x);
    curvePoints.push([toSvgX(x), toSvgY(y)]);
  }

  const pathD = curvePoints.reduce(
    (acc, [px, py], idx) => (idx === 0 ? `M ${px} ${py}` : `${acc} L ${px} ${py}`),
    ""
  );

  const rectangles = [];
  if (showIntegralArea && rectanglesCount > 0) {
    const dx = (xMax - xMin) / rectanglesCount;
    for (let i = 0; i < rectanglesCount; i++) {
      const rx = xMin + i * dx;
      const ry = getY(rx + dx / 2);
      const xStart = toSvgX(rx);
      const xEnd = toSvgX(rx + dx);
      const width = xEnd - xStart;
      const height = (ry / yMax) * graphH * rectsProgress;
      const yPos = toSvgY(0) - height;

      rectangles.push(
        <rect
          key={i}
          x={xStart}
          y={yPos}
          width={Math.max(width - 2, 1)}
          height={Math.max(height, 0)}
          fill="rgba(137, 180, 250, 0.35)"
          stroke="#89b4fa"
          strokeWidth="1.5"
          rx="2"
        />
      );
    }
  }

  return (
    <div
      style={{
        transform: `scale(${enterScale})`,
        background: "#181825",
        border: "1px solid #313244",
        padding: "20px 30px",
        borderRadius: 20,
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.6)",
      }}
    >
      <svg width={svgWidth} height={svgHeight}>
        <line
          x1={padding.left}
          y1={toSvgY(0)}
          x2={svgWidth - padding.right + 20}
          y2={toSvgY(0)}
          stroke="#6c7086"
          strokeWidth="2"
        />
        <line
          x1={padding.left}
          y1={padding.top - 10}
          x2={padding.left}
          y2={toSvgY(0)}
          stroke="#6c7086"
          strokeWidth="2"
        />

        {rectangles}

        {pathD && <path d={pathD} fill="none" stroke="#f38ba8" strokeWidth="4" strokeLinecap="round" />}

        <text x={svgWidth - padding.right} y={toSvgY(0) + 30} fill="#a6adc8" fontSize="16" fontFamily="sans-serif">
          x
        </text>
        <text x={padding.left - 20} y={padding.top} fill="#a6adc8" fontSize="16" fontFamily="sans-serif" textAnchor="end">
          y
        </text>

        <g transform={`translate(${padding.left + 20}, ${padding.top + 20})`}>
          <rect width="140" height="36" rx="8" fill="#11111b" stroke="#45475a" />
          <text x="70" y="23" fill="#f9e2af" fontSize="16" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
            {curveLabel}
          </text>
        </g>
      </svg>
    </div>
  );
};