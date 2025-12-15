"use client";
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import Spinner from "./Spinner";

export default function Canvas() {
  const canvasRef = useRef(null);
  const historyRef = useRef([]); 
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState("pencil");
  const [isReplaying, setIsReplaying] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on("connect", () => setIsConnected(true));
    newSocket.on("disconnect", () => setIsConnected(false));
    newSocket.on("connect_error", () => setIsConnected(false));

    newSocket.on("draw", (data) => {
      historyRef.current.push({ ...data, timestamp: Date.now() });
      performDraw(data);
    });

    return () => newSocket.close();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    
    const savedImage = localStorage.getItem("wb_autosave");
    if (savedImage) {
      const img = new Image();
      img.src = savedImage;
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
    }

    const interval = setInterval(() => {
      if (canvas) {
        const imageData = canvas.toDataURL();
        localStorage.setItem("wb_autosave", imageData);
        setLastSaved(new Date().toLocaleTimeString());
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (isReplaying) return; 

      switch (e.key.toLowerCase()) {
        case 'b': setTool('pencil'); break;
        case 'e': setTool('eraser'); break;
        case 'c': clearCanvas(); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [socket, isReplaying]);

  const performDraw = ({ x, y, type, toolType }) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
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
  };

  const replay = () => {
    if (historyRef.current.length === 0 || isReplaying) return;
    
    setIsReplaying(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const startTime = historyRef.current[0].timestamp;

    historyRef.current.forEach((action, index) => {
      const delay = action.timestamp - startTime;
      
      setTimeout(() => {
        performDraw(action);
        if (index === historyRef.current.length - 1) {
          setIsReplaying(false);
        }
      }, delay);
    });
  };

  const clearCanvas = () => {
    localStorage.removeItem("wb_autosave");
    
    const data = { type: "clear", timestamp: Date.now() };
    historyRef.current.push(data);
    performDraw(data);
    if (socket) socket.emit("draw", { type: "clear" });
  };

  const startDrawing = (e) => {
    if (!socket || isReplaying) return;
    const { offsetX, offsetY } = e.nativeEvent;
    setIsDrawing(true);
    
    const data = { x: offsetX, y: offsetY, type: "start", toolType: tool };
    performDraw(data);
    historyRef.current.push({ ...data, timestamp: Date.now() });
    socket.emit("draw", data);
  };

  const draw = (e) => {
    if (!isDrawing || !socket || isReplaying) return;
    const { offsetX, offsetY } = e.nativeEvent;
    
    const data = { x: offsetX, y: offsetY, type: "draw", toolType: tool };
    performDraw(data);
    historyRef.current.push({ ...data, timestamp: Date.now() });
    socket.emit("draw", data);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    if (socket && !isReplaying) {
      const data = { type: "end" };
      socket.emit("draw", data);
    }
  };

  return (
    <div className="relative w-full h-full bg-white border border-gray-300 rounded-lg shadow-lg overflow-hidden">
      {!isConnected && <Spinner message="Connecting..." />}
      
      <div className="absolute top-4 left-4 bg-white/90 p-2 rounded shadow-md pointer-events-none select-none z-10 text-sm font-mono text-gray-600">
        Tool: <span className="font-bold text-black uppercase">{tool}</span>
        {lastSaved && <span className="ml-3 text-xs text-green-600">Saved: {lastSaved}</span>}
      </div>

      <button 
        onClick={replay}
        disabled={isReplaying}
        className={`absolute bottom-6 right-6 px-6 py-2 rounded-full font-bold shadow-lg transition-all z-20 ${
          isReplaying 
            ? "bg-gray-400 text-white cursor-not-allowed" 
            : "bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:scale-105"
        }`}
      >
        {isReplaying ? "Replaying... ⏳" : "🎬 Replay History"}
      </button>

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