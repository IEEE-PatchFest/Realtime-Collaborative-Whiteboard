"use client";
import { useRef, useEffect, useState } from "react";
import Toolbar from "../../components/toolbar";



export default function Board() {
  const canvasRef=useRef(null);
  const ctxRef=useRef(null);
  const [isDrawing,setIsDrawing]=useState(false);
  const [undoStack,setUndoStack]=useState([]);
  const [redoStack,setRedoStack]=useState([]);
  useEffect(()=>{
    const canvas=canvasRef.current;
    canvas.width=window.innerWidth;
    canvas.height=window.innerHeight - 120;
    const ctx=canvas.getContext("2d");
    ctx.strokeStyle="black";
    ctx.lineWidth=3;
    ctx.lineCap="round";
    ctx.fillStyle="white";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctxRef.current=ctx;
  }, []);
  const getMousePos=(e)=>{
    const rect=canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX-rect.left,
      y: e.clientY-rect.top,
    };
  };
  const startDrawing=(e)=>{
    const ctx=ctxRef.current;
    const canvas=canvasRef.current;
    setUndoStack((prev) => [
      ...prev,
      ctx.getImageData(0, 0, canvas.width, canvas.height),
    ]);
    setRedoStack([]);
    const { x, y } = getMousePos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };
  const draw = (e) => {
    if (!isDrawing) return;
    const ctx = ctxRef.current;
    const { x, y } = getMousePos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };
  const stopDrawing = () => {
    ctxRef.current.closePath();
    setIsDrawing(false);
  };
  const undo = () => {
    if (undoStack.length === 0) return;

    const ctx = ctxRef.current;
    const canvas = canvasRef.current;
    const lastState = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [
      ...prev,
      ctx.getImageData(0, 0, canvas.width, canvas.height),
    ]);

    ctx.putImageData(lastState, 0, 0);
    setUndoStack((prev) => prev.slice(0, -1));
  };

  const redo = () => {
    if (redoStack.length === 0) return;

    const ctx = ctxRef.current;
    const canvas = canvasRef.current;
    const lastState = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [
      ...prev,
      ctx.getImageData(0, 0, canvas.width, canvas.height),
    ]);

    ctx.putImageData(lastState, 0, 0);
    setRedoStack((prev) => prev.slice(0, -1));
  };
  return (
    <>
      <Toolbar />
      <div
      style={{
        position: "fixed",
        top: 60,
        right: 20,

        zIndex: 1000,
        display: "flex",
        gap: 10,
      }}
    >
      <button 
      onClick={undo}
      disabled={undoStack.length === 0}
      style={{ color: "black" }}
      >
        Undo
      </button>
      <button 
      onClick={redo} 
      disabled={redoStack.length === 0}
      style={{ color: "black" }}
      >
        Redo
      </button>
    </div>
      <canvas
        ref={canvasRef}
        style={{ display: "block", border: "1px solid #ccc" }}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
      />
    </>
  );
}
