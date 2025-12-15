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

  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isSpacePressed, setIsSpacePressed] = useState(false);

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on("connect", () => setIsConnected(true));
    newSocket.on("disconnect", () => setIsConnected(false));
    newSocket.on("connect_error", () => setIsConnected(false));

    newSocket.on("draw", (data) => {
      historyRef.current.push({ ...data, timestamp: Date.now() });
      requestAnimationFrame(() => renderCanvas());
    });

    return () => newSocket.close();
  }, []);

  useEffect(() => {
    const savedImage = localStorage.getItem("wb_autosave");
    if (savedImage) {
      const img = new Image();
      img.src = savedImage;
    }
    const interval = setInterval(() => {
       if(canvasRef.current) {
          localStorage.setItem("wb_autosave", canvasRef.current.toDataURL());
          setLastSaved(new Date().toLocaleTimeString());
       }
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (isReplaying) return; 

      if (e.code === "Space") {
        setIsSpacePressed(true);
        document.body.style.cursor = "grab";
      }

      switch (e.key.toLowerCase()) {
        case 'b': setTool('pencil'); break;
        case 'e': setTool('eraser'); break;
        case 'c': clearCanvas(); break;
      }
    };

    const handleKeyUp = (e) => {
        if (e.code === "Space") {
            setIsSpacePressed(false);
            setIsPanning(false);
            document.body.style.cursor = "default";
        }
    }

    const handleWheel = (e) => {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const zoomSensitivity = 0.001;
            const delta = -e.deltaY * zoomSensitivity;
            const newScale = Math.min(Math.max(scale + delta, 0.1), 5);
            setScale(newScale);
        } else {
            setOffset(prev => ({
                x: prev.x - e.deltaX,
                y: prev.y - e.deltaY
            }));
        }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        window.removeEventListener('wheel', handleWheel);
    };
  }, [socket, isReplaying, scale]);

  const renderCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.setTransform(scale, 0, 0, scale, offset.x, offset.y);

      historyRef.current.forEach(action => {
          drawAction(ctx, action);
      });
  };

  useEffect(() => {
      renderCanvas();
  }, [scale, offset, historyRef.current.length]);


  const drawAction = (ctx, { x, y, type, toolType }) => {
    if (toolType === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 20 / scale;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.lineWidth = 2 / scale;
      ctx.strokeStyle = "#000000";
    }

    if (type === "start") {
      ctx.beginPath();
      ctx.moveTo(x, y);
    } else if (type === "draw") {
      ctx.lineTo(x, y);
      ctx.stroke();
    } else if (type === "clear") {
       ctx.setTransform(1, 0, 0, 1, 0, 0);
       ctx.clearRect(0, 0, 10000, 10000); 
       ctx.setTransform(scale, 0, 0, scale, offset.x, offset.y);
    } else {
      ctx.beginPath();
    }
  };

  const getMousePos = (e) => {
      const { offsetX, offsetY } = e.nativeEvent;
      return {
          x: (offsetX - offset.x) / scale,
          y: (offsetY - offset.y) / scale
      };
  };

  const handleMouseDown = (e) => {
      if (isSpacePressed) {
          setIsPanning(true);
          return;
      }
      if (!socket || isReplaying) return;
      
      const { x, y } = getMousePos(e);
      setIsDrawing(true);
      
      const data = { x, y, type: "start", toolType: tool };
      historyRef.current.push({ ...data, timestamp: Date.now() });
      socket.emit("draw", data);
      renderCanvas();
  };

  const handleMouseMove = (e) => {
      if (isPanning) {
          setOffset(prev => ({
              x: prev.x + e.movementX,
              y: prev.y + e.movementY
          }));
          return;
      }

      if (!isDrawing || !socket || isReplaying) return;
      const { x, y } = getMousePos(e);
      
      const data = { x, y, type: "draw", toolType: tool };
      historyRef.current.push({ ...data, timestamp: Date.now() });
      socket.emit("draw", data);
      renderCanvas();
  };

  const handleMouseUp = () => {
      if (isPanning) {
          setIsPanning(false);
          return;
      }
      setIsDrawing(false);
      if (socket && !isReplaying) {
          socket.emit("draw", { type: "end" });
      }
  };

  const clearCanvas = () => {
    const data = { type: "clear", timestamp: Date.now() };
    historyRef.current.push(data);
    if (socket) socket.emit("draw", { type: "clear" });
    renderCanvas();
  };
  
  const replay = () => {
      alert("Replay works best at 100% zoom!");
  };

  return (
    <div className="relative w-full h-full bg-gray-100 border border-gray-300 overflow-hidden">
      {!isConnected && <Spinner message="Connecting..." />}
      
      <div className="absolute top-4 left-4 bg-white/90 p-3 rounded-lg shadow-md pointer-events-none select-none z-10 text-sm font-mono text-gray-600 flex flex-col gap-1">
        <div>Tool: <span className="font-bold text-black uppercase">{tool}</span></div>
        <div className="text-xs text-blue-600">Zoom: {Math.round(scale * 100)}%</div>
        <div className="text-xs text-gray-400">Pos: {Math.round(offset.x)}, {Math.round(offset.y)}</div>
        <div className="mt-1 text-[10px] text-gray-500 bg-gray-200 px-1 rounded">Hold SPACE to Pan</div>
        {lastSaved && <span className="text-[10px] text-green-600">Saved: {lastSaved}</span>}
      </div>

      <button 
        onClick={() => { setScale(1); setOffset({x:0, y:0}); }}
        className="absolute bottom-6 left-6 px-4 py-2 bg-gray-800 text-white text-xs rounded shadow-lg z-20 hover:bg-black"
      >
        Reset View
      </button>

      <button 
        onClick={replay}
        className="absolute bottom-6 right-6 px-6 py-2 rounded-full font-bold shadow-lg transition-all z-20 bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:scale-105"
      >
        Replay
      </button>

      <canvas
        ref={canvasRef}
        width={window.innerWidth} 
        height={window.innerHeight}
        className="w-full h-full block touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
    </div>
  );
}