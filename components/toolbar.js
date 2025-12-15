'use client';

import { useState } from 'react';

export default function Toolbar({ socket }) {
  const [tool, setTool] = useState('brush');
  const [color, setColor] = useState('#000000');
  const [size, setSize] = useState(5);

  const tools = [
    { id: 'brush', name: 'Brush', icon: '🖌️' },
    { id: 'eraser', name: 'Eraser', icon: '🗑️' },
    { id: 'line', name: 'Line', icon: '📏' },
    { id: 'rectangle', name: 'Rectangle', icon: '⬜' },
    { id: 'circle', name: 'Circle', icon: '⭕' }
  ];

  const colors = [
    '#000000', '#FF0000', '#00FF00', '#0000FF', 
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500',
    '#800080', '#008000', '#FFC0CB', '#A52A2A'
  ];

  const handleToolChange = (newTool) => {
    setTool(newTool);
  };

  const handleColorChange = (newColor) => {
    setColor(newColor);
  };

  const clearCanvas = () => {
    socket && socket.emit('clear-canvas');
  };

  return (
    <div className="bg-white shadow-sm border-b border-gray-200 px-4 py-2">
      <div className="flex items-center space-x-6">
        {/* Tools */}
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-700">Tools:</span>
          {tools.map((tool) => (
            <button
              key={toolItem.id}
              onClick={() => handleToolChange(toolItem.id)}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                tool === toolItem.id
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              title={toolItem.name}
            >
              <span className="mr-1">{toolItem.icon}</span>
              {toolItem.name}
            </button>
          ))}
        </div>

        {/* Colors */}
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-700">Color:</span>
          <div className="flex space-x-1">
            {colors.map((colorOption) => (
              <button
                key={colorOption}
                onClick={() => handleColorChange(colorOption)}
                className={`w-8 h-8 rounded-md border-2 transition-all ${
                  color === colorOption
                    ? 'border-gray-800 scale-110'
                    : 'border-gray-300 hover:border-gray-500'
                }`}
                style={{ backgroundColor: colorOption }}
                title={colorOption}
              />
            ))}
          </div>
          <input
            type="color"
            value={color}
            onChange={(e) => handleColorChange(e.target.value)}
            className="w-8 h-8 rounded-md border border-gray-300 cursor-pointer"
          />
        </div>

        {/* Brush Size */}
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-700">Size:</span>
          <input
            type="range"
            min="1"
            max="50"
            value={size}
            onChange={(e) => setSize(parseInt(e.target.value))}
            className="w-20"
          />
          <span className="text-sm text-gray-600 w-8">{size}px</span>
        </div>

        {/* Clear Canvas */}
        <button
          onClick={clearCanvas}
          className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors text-sm font-medium"
        >
          Clear
        </button>

        {/* hidden inputs to pass settings to canvas */}
        <div className="hidden">
          <input type="hidden" id="selected-tool" value={tool} />
          <input type="hidden" id="selected-color" value={color} />
          <input type="hidden" id="brush-size" value={size} />
        </div>
      </div>
    </div>
  );
}
