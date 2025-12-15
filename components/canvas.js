'use client';

import { useRef, useEffect, useState, useCallback } from 'react';

export default function Canvas({ socket, user, connectedUsers }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPos, setLastPos] = useState(null);
  const [otherCursors, setOtherCursors] = useState(new Map());

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight - 120; // Account for header and toolbar

    // Set initial canvas properties
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const handleResize = () => {
      // save current drawing
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight - 120; // header + toolbar
      ctx.putImageData(imageData, 0, 0);
      // reset canvas props after resize
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    const handleDraw = (data) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      drawLine(ctx, data.from, data.to, data.color, data.size, data.tool);
    };

    const handleClearCanvas = (data) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Optional: Show who cleared the canvas
      if (data && data.userName && data.userName !== user.name) {
        console.log(`Canvas cleared by ${data.userName}`);
      }
    };

    const handleCursorMove = (data) => {
      setOtherCursors(prev => {
        const updated = new Map(prev);
        updated.set(data.socketId, {
          x: data.x,
          y: data.y,
          userId: data.userId,
          userName: data.userName,
          lastSeen: Date.now()
        });
        return updated;
      });
    };

    const handleUserLeft = (data) => {
      setOtherCursors(prev => {
        const updated = new Map(prev);
        updated.delete(data.socketId);
        return updated;
      });
    };

    socket.on('draw', handleDraw);
    socket.on('clear-canvas', handleClearCanvas);
    socket.on('cursor-move', handleCursorMove);
    socket.on('user-left', handleUserLeft);

    return () => {
      socket.off('draw', handleDraw);
      socket.off('clear-canvas', handleClearCanvas);
      socket.off('cursor-move', handleCursorMove);
      socket.off('user-left', handleUserLeft);
    };
  }, [socket]);

  const drawLine = (ctx, from, to, color, size, tool) => {
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
    }
    ctx.lineWidth = size;
    
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  };

  const getMousePos = useCallback((e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }, []);

  // get current tool settings from toolbar
  const getCurrentTool = () => document.getElementById('selected-tool')?.value || 'brush';
  const getCurrentColor = () => document.getElementById('selected-color')?.value || '#000000';
  const getCurrentSize = () => parseInt(document.getElementById('brush-size')?.value) || 5;

  const handleMouseDown = (e) => {
    if (!socket) return;
    
    setIsDrawing(true);
    const pos = getMousePos(e);
    setLastPos(pos);
  };

  const handleMouseMove = (e) => {
    const pos = getMousePos(e);
    
    // always send cursor updates
    socket && socket.emit('cursor-move', pos);

    if (!isDrawing || !lastPos) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const currentTool = getCurrentTool();
    const currentColor = getCurrentColor();
    const currentSize = getCurrentSize();

    // draw on our canvas first
    drawLine(ctx, lastPos, pos, currentColor, currentSize, currentTool);

    // then broadcast to others
    socket && socket.emit('draw', {
      from: lastPos,
      to: pos,
      color: currentColor,
      size: currentSize,
      tool: currentTool
    });

    setLastPos(pos);
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    setLastPos(null);
  };

  const handleMouseLeave = () => {
    setIsDrawing(false);
    setLastPos(null);
  };

  return (
    <div className="relative w-full h-full bg-white">
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 cursor-crosshair"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
      />
      
      {/* other users' cursors */}
      {Array.from(otherCursors.entries()).map(([socketId, cursor]) => (
        <div
          key={socketId}
          className="absolute pointer-events-none z-10"
          style={{
            left: cursor.x - 4,
            top: cursor.y - 4
          }}
        >
          <div className="w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow-lg"></div>
          <div className="absolute top-4 left-2 bg-blue-500 text-white text-xs px-2 py-1 rounded whitespace-nowrap shadow-lg">
            {cursor.userName}
          </div>
        </div>
      ))}

      {/* Instructions overlay */}
      {connectedUsers.length === 1 && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center text-gray-400 pointer-events-none">
          <div className="bg-white/80 rounded-lg p-6 shadow-lg">
            <h3 className="text-lg font-medium mb-2">Welcome to the Whiteboard!</h3>
            <p>Start drawing to collaborate with others.</p>
            <p className="text-sm mt-2">Share this page with others to draw together in real-time.</p>
          </div>
        </div>
      )}
    </div>
  );
}