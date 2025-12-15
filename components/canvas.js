'use client';

import { useRef, useEffect } from 'react';

export default function Canvas({ currentTool, brushThickness }) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const isInitializedRef = useRef(false);

  // Initialize canvas once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isInitializedRef.current) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match display size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    // Fill canvas with white background
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    isInitializedRef.current = true;
  }, []);

  // Update drawing properties when tool or thickness changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set drawing properties based on current tool
    if (currentTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = brushThickness * 2; // Eraser is larger than brush
      ctx.lineCap = 'round';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = brushThickness;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'black';
    }
  }, [currentTool, brushThickness]);

  // Set up event listeners once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const startDrawing = (e) => {
      isDrawingRef.current = true;
      ctx.beginPath();
      ctx.moveTo(e.offsetX, e.offsetY);
    };

    const draw = (e) => {
      if (!isDrawingRef.current) return;
      ctx.lineTo(e.offsetX, e.offsetY);
      ctx.stroke();
    };

    const stopDrawing = () => {
      isDrawingRef.current = false;
    };

    // Add event listeners
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', stopDrawing);

    // Cleanup
    return () => {
      canvas.removeEventListener('mousedown', startDrawing);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', stopDrawing);
      canvas.removeEventListener('mouseout', stopDrawing);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        border: '1px solid #ccc',
        width: '100%',
        height: '80vh',
        display: 'block',
        backgroundColor: 'white',
        cursor: currentTool === 'eraser' ? 'crosshair' : 'crosshair'
      }}
    />
  );
}