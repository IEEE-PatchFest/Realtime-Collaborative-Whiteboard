export default function Toolbar({ currentTool, onToolChange }) {
  return (
    <div style={{
      padding: '10px',
      backgroundColor: '#eee',
      borderBottom: '1px solid #ccc'
    }}>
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
  );
}
