"use client";
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import Spinner from "./Spinner";

export default function Canvas() {
  const canvasRef = useRef(null);
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState("pencil");

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on("connect", () => setIsConnected(true));
    newSocket.on("disconnect", () => setIsConnected(false));
    newSocket.on("connect_error", () => setIsConnected(false));

    newSocket.on("draw", ({ x, y, type, toolType }) => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      
      if (toolType === "eraser") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.lineWidth = 20;
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#000000";
      }

      if (type === "start") {
        ctx.beginPath();
        ctx.moveTo(x, y);
      } else if (type === "draw") {
        ctx.lineTo(x, y);
        ctx.stroke();
      } else if (type === "clear") {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      } else {
        ctx.beginPath();
      }
    });

    return () => newSocket.close();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      switch (e.key.toLowerCase()) {
        case 'b':
          setTool('pencil');
          break;
        case 'e':
          setTool('eraser');
          break;
        case 'c':
          clearCanvas();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [socket]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (socket) socket.emit("draw", { type: "clear" });
  };

  const getContext = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    
    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 20;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#000000";
    }
    return ctx;
  };

  const startDrawing = (e) => {
    if (!socket) return;
    const { offsetX, offsetY } = e.nativeEvent;
    
    setIsDrawing(true);
    const ctx = getContext();
    ctx.beginPath();
    ctx.moveTo(offsetX, offsetY);
    
    socket.emit("draw", { x: offsetX, y: offsetY, type: "start", toolType: tool });
  };

  const draw = (e) => {
    if (!isDrawing || !socket) return;
    const { offsetX, offsetY } = e.nativeEvent;
    
    const ctx = getContext();
    ctx.lineTo(offsetX, offsetY);
    ctx.stroke();

    socket.emit("draw", { x: offsetX, y: offsetY, type: "draw", toolType: tool });
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    if (socket) socket.emit("draw", { type: "end" });
  };

  return (
    <div className="relative w-full h-full bg-white border border-gray-300 rounded-lg shadow-lg overflow-hidden">
      {!isConnected && (
        <Spinner message="Connecting to Whiteboard Server..." />
      )}
      
      <div className="absolute top-4 left-4 bg-white/90 p-2 rounded shadow-md pointer-events-none select-none z-10 text-sm font-mono text-gray-600">
        Tool: <span className="font-bold text-black uppercase">{tool}</span> <span className="opacity-50">(Press B/E/C)</span>
      </div>

      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className={`w-full h-full touch-none ${tool === 'eraser' ? 'cursor-cell' : 'cursor-crosshair'}`}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
      />
    </div>
  );
}