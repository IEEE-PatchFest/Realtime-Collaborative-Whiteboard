import React, { useEffect, useState } from 'react';

const PresenceList = ({ socket }) => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (socket) {
      socket.on('userJoined', (user) => {
        setUsers((prev) => [...prev, user.name]);
      });
      socket.on('userLeft', (user) => {
        setUsers((prev) => prev.filter((name) => name !== user.name));
      });
    }
  }, [socket]);

  return (
    <div>
      <h3>Online Users:</h3>
      <ul>
        {users.map((name, index) => (
          <li key={index}>{name}</li>
        ))}
      </ul>
    </div>
  );
};

export default PresenceList;
