import React from 'react';

const Cursor = ({ x, y, name }) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        pointerEvents: 'none',
      }}
    >
      <div>{name}</div> {/* Display name as label */}
    </div>
  );
};

export default Cursor;
