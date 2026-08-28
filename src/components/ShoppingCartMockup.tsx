import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ShoppingCartItem } from "../schema";

interface ShoppingCartMockupProps {
  items?: ShoppingCartItem[];
  highlightAction?: "add" | "increment" | "decrement" | "remove" | "empty";
}

const defaultItems: ShoppingCartItem[] = [
  { id: "1", name: "Laptop", unitPrice: 1200, qty: 1 },
  { id: "2", name: "Wireless Mouse", unitPrice: 25, qty: 2 },
  { id: "3", name: "Mechanical Keyboard", unitPrice: 75, qty: 1 },
];

export const ShoppingCartMockup: React.FC<ShoppingCartMockupProps> = ({
  items = defaultItems,
  highlightAction = "increment",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterScale = spring({ frame, fps, config: { damping: 14 } });
  const subtotal = items.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
  const totalQty = items.reduce((acc, item) => acc + item.qty, 0);
  const pulse = Math.sin(frame / 6) * 0.06 + 1;

  return (
    <div
      style={{
        transform: `scale(${enterScale})`,
        width: 780,
        backgroundColor: "#181825",
        borderRadius: 20,
        border: "1px solid #313244",
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.7)",
        padding: 32,
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: "#cdd6f4",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid #313244",
          paddingBottom: 16,
          marginBottom: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 26 }}>🛒</span>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Customer Cart</h2>
        </div>
        <div
          style={{
            backgroundColor: "#313244",
            padding: "6px 14px",
            borderRadius: 12,
            fontSize: 14,
            fontWeight: 700,
            color: "#89b4fa",
          }}
        >
          {totalQty} Items Selected
        </div>
      </div>

      {/* Item Lines */}
      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 0", color: "#6c7086", fontSize: 18 }}>
          Your cart is currently empty ($0.00).
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
          {items.map((item, index) => (
            <div
              key={item.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: "#1e1e2e",
                border: "1px solid #313244",
                padding: "14px 18px",
                borderRadius: 12,
              }}
            >
              <div>
                <div style={{ fontSize: 17, fontWeight: 600, color: "#cdd6f4" }}>{item.name}</div>
                <div style={{ fontSize: 13, color: "#a6adc8", fontFamily: "monospace", marginTop: 2 }}>
                  ${item.unitPrice.toLocaleString()} × {item.qty} ={" "}
                  <span style={{ color: "#f9e2af", fontWeight: 700 }}>
                    ${(item.unitPrice * item.qty).toLocaleString()}
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    backgroundColor: "#11111b",
                    padding: "6px 12px",
                    borderRadius: 8,
                    border: "1px solid #45475a",
                  }}
                >
                  <button
                    style={{
                      background: "none",
                      border: "none",
                      color: "#f38ba8",
                      fontSize: 16,
                      fontWeight: "bold",
                    }}
                  >
                    −
                  </button>
                  <span style={{ fontWeight: 800, fontSize: 16, minWidth: 20, textAlign: "center" }}>
                    {item.qty}
                  </span>
                  <button
                    style={{
                      background: "none",
                      border: "none",
                      color: "#a6e3a1",
                      fontSize: 16,
                      fontWeight: "bold",
                      transform: highlightAction === "increment" && index === 0 ? `scale(${pulse})` : "none",
                    }}
                  >
                    +
                  </button>
                </div>
                <button
                  style={{
                    background: "rgba(243, 139, 168, 0.15)",
                    border: "1px solid #f38ba8",
                    color: "#f38ba8",
                    padding: "6px 10px",
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pricing Summary */}
      <div style={{ borderTop: "1px solid #313244", paddingTop: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: "#a6adc8", fontSize: 16, fontWeight: 500 }}>
            Calculated Subtotal (Sum of all lines):
          </span>
          <span style={{ fontSize: 24, fontWeight: 800, color: "#a6e3a1", fontFamily: "monospace" }}>
            ${subtotal.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};