"use client";
import { useEffect, useRef, useState } from "react";
import Toolbar from "../../components/toolbar";



export default function Board() {
  const canvasRef=useRef(null);
  const ctxRef=useRef(null);
  const [tool,setTool]=useState("brush");
  const [isDrawing,setIsDrawing]=useState(false);
  const [undoStack,setUndoStack]=useState([]);
  const [redoStack,setRedoStack]=useState([]);
  useEffect(() => {
    const canvas=canvasRef.current;
    canvas.width=window.innerWidth;
    canvas.height=window.innerHeight - 100;
    const ctx=canvas.getContext("2d");
    ctx.fillStyle="white";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle="black";
    ctx.lineCap="round";
    ctx.lineWidth=4;
    ctxRef.current=ctx;
  }, []);
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key==="b"||e.key==="B") setTool("brush");       
      if (e.key==="e"||e.key==="E") setTool("eraser");       
      if (e.key==="c"||e.key==="C") clearCanvas();         
      if (e.key==="z"||e.key==="Z") undo();                
      if (e.key==="y"||e.key==="Y") redo();                
    };

    window.addEventListener("keydown",handleKeyDown);
    return () => window.removeEventListener("keydown",handleKeyDown);
  }, [undoStack,redoStack]);

  const startDrawing = (e) => {
    const ctx = ctxRef.current;
    setUndoStack((prev) => [...prev, ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height)]);
    setRedoStack([]);
    ctx.beginPath();
    ctx.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const ctx = ctxRef.current;
    ctx.strokeStyle = tool === "eraser" ? "white" : "black";
    ctx.lineTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    ctx.stroke();
  };

  const stopDrawing = () => {
    ctxRef.current.closePath();
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const ctx = ctxRef.current;
    const canvas = canvasRef.current;
    setUndoStack((prev) => [...prev, ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height)]);
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const undo = () => {
    if (undoStack.length === 0) return;
    const ctx = ctxRef.current;
    const last = undoStack[undoStack.length - 1];

    setRedoStack((prev) => [...prev, ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height)]);
    ctx.putImageData(last, 0, 0);
    setUndoStack((prev) => prev.slice(0, -1));
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const ctx = ctxRef.current;
    const last = redoStack[redoStack.length - 1];

    setUndoStack((prev) => [...prev, ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height)]);
    ctx.putImageData(last, 0, 0);
    setRedoStack((prev) => prev.slice(0, -1));
  };

  return (
    <>
      <Toolbar  tool={tool} setTool={setTool}/>
      <canvas
        ref={canvasRef}
        style={{ border: "1px solid #ccc", display: "block" }}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
      />
      <div
      style={{
        position: "fixed",
        right: 16,
        top: 90,
        background: "rgba(1, 1, 1, 0.9)",
        border: "1px solid #080808ff",
        borderRadius: 8,
        padding: "10px 14px",
        fontSize: 14,
        zIndex: 999,
        }
      }
      >
       <strong>Shortcuts</strong>
       <div>B → Brush</div>
       <div>E → Eraser</div>
       <div>C → Clear</div>
       <div>Z → Undo</div>
       <div>Y → Redo</div>
      </div>
    </>
  );
}
