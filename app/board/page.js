"use client";
import {useRef,useEffect,useState} from "react";
import Toolbar from "../../components/toolbar";

export default function Board() {
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const [isdrawing, setisdrawing] = useState(false);
  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight - 100;
    const ctx = canvas.getContext("2d");
    ctx.strokeStyle = "black";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctxRef.current = ctx;
  }, []);

  const getMousePos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const startDrawing = (e) => {
    const ctx = ctxRef.current;
    const {x,y} = getMousePos(e);
    ctx.beginPath();
    ctx.moveTo(x,y);
    setisdrawing(true);
  };

  const draw=(e) => {
    if (!isdrawing) return;
    const ctx = ctxRef.current;
    const {x,y} = getMousePos(e);
    ctx.lineTo(x,y);
    ctx.stroke();
  };

  const stopDrawing=() => {
    ctxRef.current.closePath();
    setisdrawing(false);
  };

  return (
    <>
      <Toolbar />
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
