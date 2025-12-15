"use client";
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import Spinner from "./Spinner";

export default function Canvas({ roomId }) {
  const canvasRef = useRef(null);
  const historyRef = useRef([]);
  const redoStackRef = useRef([]); 
  const fileInputRef = useRef(null); 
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
  
  const shapeStartRef = useRef(null);
  const currentShapeRef = useRef(null);

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on("connect", () => {
        setIsConnected(true);
        if (roomId) newSocket.emit("join-room", roomId);
    });

    newSocket.on("disconnect", () => setIsConnected(false));
    newSocket.on("connect_error", () => setIsConnected(false));

    newSocket.on("draw", (data) => {
      if (roomId && data.roomId !== roomId) return;

      historyRef.current.push({ ...data, timestamp: Date.now() });
      requestAnimationFrame(() => renderCanvas());
    });

    return () => newSocket.close();
  }, [roomId]);

  useEffect(() => {
    const key = roomId ? `wb_autosave_${roomId}` : "wb_autosave";
    const savedImage = localStorage.getItem(key);
    if (savedImage) {
      const img = new Image();
      img.src = savedImage;
    }
    const interval = setInterval(() => {
       if(canvasRef.current) {
          localStorage.setItem(key, canvasRef.current.toDataURL());
          setLastSaved(new Date().toLocaleTimeString());
       }
    }, 5000);
    return () => clearInterval(interval);
  }, [roomId]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (isReplaying) return; 

      if (e.code === "Space") {
        setIsSpacePressed(true);
        document.body.style.cursor = "grab";
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }

      switch (e.key.toLowerCase()) {
        case 'b': setTool('pencil'); break;
        case 'e': setTool('eraser'); break;
        case 'l': setTool('line'); break;
        case 'r': setTool('rect'); break;
        case 'o': setTool('circle'); break;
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

      if (isDrawing && currentShapeRef.current) {
          drawAction(ctx, currentShapeRef.current);
      }
  };

  useEffect(() => {
      renderCanvas();
  }, [scale, offset, historyRef.current.length]);

  const undo = () => {
    if (historyRef.current.length === 0) return;
    const lastAction = historyRef.current.pop();
    redoStackRef.current.push(lastAction);
    renderCanvas();
  };

  const redo = () => {
    if (redoStackRef.current.length === 0) return;
    const action = redoStackRef.current.pop();
    historyRef.current.push(action);
    renderCanvas();
  };

  const drawAction = (ctx, action) => {
    const { x, y, endX, endY, type, toolType, imageSrc } = action;

    ctx.beginPath();
    
    if (toolType === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 20 / scale;
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.lineWidth = 2 / scale;
      ctx.strokeStyle = "#000000";
    }

    if (type === "start") {
      ctx.moveTo(x, y);
    } else if (type === "draw") {
      ctx.moveTo(x, y); 
      ctx.lineTo(x, y); 
      ctx.stroke(); 
      ctx.beginPath();
      ctx.moveTo(action.prevX || x, action.prevY || y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else if (type === "line") {
        ctx.moveTo(x, y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
    } else if (type === "rect") {
        ctx.strokeRect(x, y, endX - x, endY - y);
    } else if (type === "circle") {
        const radius = Math.sqrt(Math.pow(endX - x, 2) + Math.pow(endY - y, 2));
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.stroke();
    } else if (type === "image" && imageSrc) {
        const img = new Image();
        img.src = imageSrc;
        ctx.drawImage(img, x, y, 200, 200); 
    } else if (type === "clear") {
       ctx.setTransform(1, 0, 0, 1, 0, 0);
       ctx.clearRect(0, 0, 10000, 10000); 
       ctx.setTransform(scale, 0, 0, scale, offset.x, offset.y);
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
      
      redoStackRef.current = [];

      const { x, y } = getMousePos(e);
      setIsDrawing(true);
      
      if (['line', 'rect', 'circle'].includes(tool)) {
          shapeStartRef.current = { x, y };
          currentShapeRef.current = { 
              x, y, endX: x, endY: y, 
              type: tool, toolType: tool 
          };
      } else {
          shapeStartRef.current = { x, y }; 
          const data = { x, y, type: "start", toolType: tool, roomId }; 
          historyRef.current.push({ ...data, timestamp: Date.now() });
          socket.emit("draw", data);
      }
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
      
      if (['line', 'rect', 'circle'].includes(tool)) {
          currentShapeRef.current = {
              x: shapeStartRef.current.x,
              y: shapeStartRef.current.y,
              endX: x,
              endY: y,
              type: tool,
              toolType: tool
          };
          renderCanvas();
      } else {
          const prevX = shapeStartRef.current ? shapeStartRef.current.x : x;
          const prevY = shapeStartRef.current ? shapeStartRef.current.y : y;
          
          const data = { x, y, prevX, prevY, type: "draw", toolType: tool, roomId };
          historyRef.current.push({ ...data, timestamp: Date.now() });
          socket.emit("draw", data);
          
          shapeStartRef.current = { x, y };
          renderCanvas();
      }
  };

  const handleMouseUp = (e) => {
      if (isPanning) {
          setIsPanning(false);
          return;
      }
      
      if (isDrawing && ['line', 'rect', 'circle'].includes(tool)) {
          const { x, y } = getMousePos(e);
          const shapeData = {
              x: shapeStartRef.current.x,
              y: shapeStartRef.current.y,
              endX: x,
              endY: y,
              type: tool,
              toolType: tool,
              roomId,
              timestamp: Date.now()
          };
          historyRef.current.push(shapeData);
          socket.emit("draw", shapeData);
          currentShapeRef.current = null;
          shapeStartRef.current = null;
          renderCanvas();
      } else if (isDrawing) {
          if (socket && !isReplaying) {
              socket.emit("draw", { type: "end", roomId });
          }
      }
      setIsDrawing(false);
  };

  const handleImageUpload = (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
          const imageSrc = event.target.result;
          const img = new Image();
          img.onload = () => {
              const x = (100 - offset.x) / scale;
              const y = (100 - offset.y) / scale;
              
              const data = {
                  type: "image",
                  imageSrc: imageSrc,
                  x: x,
                  y: y,
                  roomId,
                  timestamp: Date.now()
              };
              
              historyRef.current.push(data);
              redoStackRef.current = [];
              socket.emit("draw", data);
              renderCanvas();
          };
          img.src = imageSrc;
      };
      reader.readAsDataURL(file);
  };

  const clearCanvas = () => {
    const data = { type: "clear", timestamp: Date.now(), roomId }; 
    historyRef.current.push(data);
    redoStackRef.current = [];
    if (socket) socket.emit("draw", data);
    renderCanvas();
  };
  
  const replay = () => {
      if (historyRef.current.length === 0 || isReplaying) return;
      setIsReplaying(true);
      
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, offset.x, offset.y);

      const startTime = historyRef.current[0].timestamp;

      historyRef.current.forEach((action, index) => {
          const delay = action.timestamp - startTime;
          setTimeout(() => {
              drawAction(ctx, action);
              if (index === historyRef.current.length - 1) {
                  setIsReplaying(false);
              }
          }, delay);
      });
  };

  return (
    <div className="relative w-full h-full bg-gray-100 border border-gray-300 overflow-hidden">
      {!isConnected && <Spinner message={`Connecting to Room: ${roomId || 'Lobby'}...`} />}
      
      <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleImageUpload} 
          accept="image/*" 
          className="hidden" 
      />

      <div className="absolute top-4 left-4 bg-white/90 p-3 rounded-lg shadow-md pointer-events-none select-none z-10 text-sm font-mono text-gray-600 flex flex-col gap-2">
        <div className="font-bold text-black border-b pb-1">Room: {roomId || 'Local'}</div>
        <div className="flex gap-2 pointer-events-auto flex-wrap max-w-[200px]">
            <button onClick={() => setTool('pencil')} className={`p-1 border rounded ${tool === 'pencil' ? 'bg-blue-100 border-blue-500' : ''}`} title="Pencil (B)">✏️</button>
            <button onClick={() => setTool('eraser')} className={`p-1 border rounded ${tool === 'eraser' ? 'bg-blue-100 border-blue-500' : ''}`} title="Eraser (E)">🧹</button>
            <button onClick={() => setTool('line')} className={`p-1 border rounded ${tool === 'line' ? 'bg-blue-100 border-blue-500' : ''}`} title="Line (L)">📏</button>
            <button onClick={() => setTool('rect')} className={`p-1 border rounded ${tool === 'rect' ? 'bg-blue-100 border-blue-500' : ''}`} title="Rectangle (R)">⬜</button>
            <button onClick={() => setTool('circle')} className={`p-1 border rounded ${tool === 'circle' ? 'bg-blue-100 border-blue-500' : ''}`} title="Circle (O)">⭕</button>
            <button onClick={() => fileInputRef.current?.click()} className="p-1 border rounded bg-yellow-50 hover:bg-yellow-100" title="Upload Image">🖼️</button>
        </div>
        
        <div className="flex gap-2 pointer-events-auto mt-1">
             <button onClick={undo} className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 text-xs font-bold" title="Undo (Ctrl+Z)">↩️ Undo</button>
             <button onClick={redo} className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 text-xs font-bold" title="Redo (Ctrl+Y)">↪️ Redo</button>
        </div>

        <div className="text-xs text-blue-600">Zoom: {Math.round(scale * 100)}%</div>
        <div className="mt-1 text-[10px] text-gray-500 bg-gray-200 px-1 rounded">SPACE+Drag to Pan</div>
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
        disabled={isReplaying}
        className="absolute bottom-6 right-6 px-6 py-2 rounded-full font-bold shadow-lg transition-all z-20 bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:scale-105 disabled:opacity-50"
      >
        {isReplaying ? "Replaying..." : "Replay"}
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