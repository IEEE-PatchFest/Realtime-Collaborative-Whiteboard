'use client';

import { useState } from 'react';
import Toolbar from "../../components/toolbar";
import Canvas from "../../components/canvas";

export default function Board() {
  const [currentTool, setCurrentTool] = useState('brush');
  const [brushThickness, setBrushThickness] = useState(2);

  return (
    <>
      <Toolbar
        currentTool={currentTool}
        onToolChange={setCurrentTool}
        brushThickness={brushThickness}
        onThicknessChange={setBrushThickness}
      />
      <Canvas currentTool={currentTool} brushThickness={brushThickness} />
    </>
  );
}
