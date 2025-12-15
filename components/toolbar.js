"use client";
export default function Toolbar({tool,setTool}) {
  return (
    <div style={{ padding: 10, background: "#eee",display: "flex",gap: 10,position: "sticky",top:0,zIndex: 10, }}>
      <button
        title="Brush (B)"
        style={{ fontWeight: tool === "brush" ? "bold" : "normal" }}
        onClick={() => setTool("brush")}
      >
      Brush
      </button>

      <button
        title="Eraser (E)" 
        style={{ fontWeight: tool === "eraser" ? "bold" : "normal" }}
        onClick={() => setTool("eraser")}
      >
      Eraser
      </button>
      <button title="Clear Canvas (C)" disabled>
        Clear
      </button>

      <button title="Undo (Z)" disabled>
        Undo
      </button>

      <button title="Redo (Y)" disabled>
        Redo
      </button>
    </div>
  );
}
