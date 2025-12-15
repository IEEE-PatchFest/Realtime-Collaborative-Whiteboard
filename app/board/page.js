"use client";
import React, { useState } from "react";
import Toolbar from "../../components/toolbar";
import Canvas from "../../components/canvas";

export default function Board() {
  const [brushSize, setBrushSize] = useState(2);
  const [brushColor, setBrushColor] = useState("#000000");

  return (
    <>
      <Toolbar brushSize={brushSize} onBrushSizeChange={setBrushSize} brushColor={brushColor} onBrushColorChange={setBrushColor} />
      <Canvas brushSize={brushSize} brushColor={brushColor} />
    </>
  );
}
