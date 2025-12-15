'use client';

import { useState } from 'react';
import Toolbar from "../../components/toolbar";
import Canvas from "../../components/canvas";

export default function Board() {
  const [currentTool, setCurrentTool] = useState('brush');

  return (
    <>
      <Toolbar currentTool={currentTool} onToolChange={setCurrentTool} />
      <Canvas currentTool={currentTool} />
    </>
  );
}
