import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Whiteboard from './components/Whiteboard';
import useSocket from './hooks/useSocket';

const App = () => {
  const [userName, setUserName] = useState(null);
  const socket = useSocket(userName);

  useEffect(() => {
    const storedName = localStorage.getItem('guestName');
    if (storedName) {
      setUserName(storedName);
    }
  }, []);

  const handleLogin = (name) => {
    setUserName(name);
  };

  if (!userName) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div>
      {/* ...existing code... */}
      <Whiteboard socket={socket} userName={userName} />
      {/* ...existing code... */}
    </div>
  );
};

export default App;
