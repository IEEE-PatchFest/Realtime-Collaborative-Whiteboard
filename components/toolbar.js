export default function Toolbar({ currentTool, onToolChange, brushThickness, onThicknessChange }) {
  const thicknesses = [1, 2, 5, 10];

  return (
    <div style={{
      padding: '10px',
      backgroundColor: '#eee',
      borderBottom: '1px solid #ccc'
    }}>
      <div style={{ marginBottom: '10px' }}>
        <button
          style={{
            marginRight: '10px',
            padding: '5px 10px',
            border: currentTool === 'brush' ? '2px solid #007bff' : '1px solid #ccc',
            backgroundColor: currentTool === 'brush' ? '#e3f2fd' : 'white',
            cursor: 'pointer',
            fontWeight: currentTool === 'brush' ? 'bold' : 'normal'
          }}
          onClick={() => onToolChange('brush')}
        >
          Brush
        </button>
        <button
          style={{
            padding: '5px 10px',
            border: currentTool === 'eraser' ? '2px solid #007bff' : '1px solid #ccc',
            backgroundColor: currentTool === 'eraser' ? '#e3f2fd' : 'white',
            cursor: 'pointer',
            fontWeight: currentTool === 'eraser' ? 'bold' : 'normal'
          }}
          onClick={() => onToolChange('eraser')}
        >
          Eraser
        </button>
      </div>

      <div>
        <span style={{ marginRight: '10px', fontSize: '14px', fontWeight: 'bold' }}>Thickness:</span>
        {thicknesses.map((thickness) => (
          <button
            key={thickness}
            style={{
              marginRight: '5px',
              padding: '3px 8px',
              border: brushThickness === thickness ? '2px solid #28a745' : '1px solid #ccc',
              backgroundColor: brushThickness === thickness ? '#d4edda' : 'white',
              cursor: 'pointer',
              fontSize: '12px',
              minWidth: '30px'
            }}
            onClick={() => onThicknessChange(thickness)}
          >
            {thickness}px
          </button>
        ))}
      </div>
    </div>
  );
}
