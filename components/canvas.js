"use client";
import React, { useEffect, useRef } from "react";

export default function Canvas({ brushSize = 2, brushColor = "#000000" }) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const parent = canvas.parentElement || document.body;

    function setupContext() {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = brushColor; // brush color
      ctx.lineWidth = brushSize;
    }

    function resize() {
      const ratio = window.devicePixelRatio || 1;
      const width = Math.max(parent.clientWidth, 300);
      const height = Math.max(parent.clientHeight, 400);

      // set CSS size
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";

      // set actual size in device pixels
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);

      // scale drawing operations to device pixels
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      setupContext();
    }

    resize();
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
    };
  }, []);

  // update brush size when prop changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.lineWidth = brushSize;
  }, [brushSize]);

  // update brush color when prop changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.strokeStyle = brushColor;
  }, [brushColor]);

  const getPointerPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    if (e.touches && e.touches[0]) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const drawLine = (from, to) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  };

  const onPointerDown = (e) => {
    e.preventDefault();
    isDrawingRef.current = true;
    lastPosRef.current = getPointerPos(e);
  };

  const onPointerMove = (e) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const pos = getPointerPos(e);
    drawLine(lastPosRef.current, pos);
    lastPosRef.current = pos;
  };

  const stopDrawing = (e) => {
    if (!isDrawingRef.current) return;
    e && e.preventDefault();
    isDrawingRef.current = false;
  };

  return (
    <div style={{ flex: 1, minHeight: 400, position: "relative" }}>
      <canvas
        ref={canvasRef}
        style={{ display: "block", width: "100%", height: "100%", touchAction: "none", cursor: "crosshair" }}
        onMouseDown={onPointerDown}
        onMouseMove={onPointerMove}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={onPointerDown}
        onTouchMove={onPointerMove}
        onTouchEnd={stopDrawing}
      />
    </div>
  );
}
