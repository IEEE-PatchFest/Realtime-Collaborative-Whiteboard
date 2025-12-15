"use client";
import {useRef,useEffect,useState} from "react";
import Toolbar from "../../components/toolbar";

export default function Board() {
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const [isdrawing, setisdrawing] = useState(false);
  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = window.innerWidth*0.75
    canvas.height = window.innerHeight*0.75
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
    setisdrawing(false);
  };

  return (
    <>
      <Toolbar />
      <div
        style={{
          background: "#ccc",
          minHeight: "calc(100vh - 1000px)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      ></div>
      <canvas
        ref={canvasRef}
        style={{background: "white",border: "2px solid #999",width: "75vw",height: "75vh",maxWidth: "100%",maxHeight: "100%"}}
        onMouseDown={startDrawing}  
        onMouseMove={draw}      
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}  
      />
    </>
  );
}
