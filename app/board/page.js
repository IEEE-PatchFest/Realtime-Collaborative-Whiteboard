"use client";
import React, { useState } from "react";
import Toolbar from "../../components/toolbar";
import Canvas from "../../components/canvas";

export default function Board() {
  const [brushSize, setBrushSize] = useState(2);

  return (
    <>
      <Toolbar brushSize={brushSize} onBrushSizeChange={setBrushSize} />
      <Canvas brushSize={brushSize} />
    </>
  );
}
