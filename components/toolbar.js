export default function Toolbar() {
  return (
    <div style={{ padding: 10, background: "#eee" }}>
    </div>
  );
}
"use client";
import React from "react";

export default function Toolbar({ brushSize = 2, onBrushSizeChange = () => {}, brushColor = "#000000", onBrushColorChange = () => {} }) {
  return (
    <div style={{ padding: 10, background: "#eee", display: "flex", gap: 8, alignItems: "center" }}>
      <label style={{ fontSize: 14 }}>Brush:</label>
      <select value={brushSize} onChange={(e) => onBrushSizeChange(Number(e.target.value))}>
        <option value={1}>1</option>
        <option value={2}>2</option>
        <option value={4}>4</option>
        <option value={6}>6</option>
        <option value={8}>8</option>
        <option value={10}>10</option>
      </select>

      <label style={{ fontSize: 14 }}>Color:</label>
      <input type="color" value={brushColor} onChange={(e) => onBrushColorChange(e.target.value)} />
    </div>
  );
}
