'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import io from 'socket.io-client';
import Toolbar from "../../components/toolbar";
import Canvas from "../../components/canvas";

export default function Board() {
  const [user, setUser] = useState(null);
  const [socket, setSocket] = useState(null);
  const [connectedUsers, setConnectedUsers] = useState([]);
  const [isConnecting, setIsConnecting] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check authentication
    const userData = localStorage.getItem('whiteboardUser');
    if (!userData) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);

    // Initialize socket connection
    const newSocket = io('http://localhost:3001');
    setSocket(newSocket);

    // Join with user data
    newSocket.emit('user-join', parsedUser);

    // Handle socket events
    newSocket.on('join-confirmed', (userData) => {
      console.log('Successfully joined:', userData);
      setIsConnecting(false);
    });

    newSocket.on('users-update', (users) => {
      console.log('Connected users:', users);
      setConnectedUsers(users);
    });

    newSocket.on('connect', () => {
      console.log('Connected to socket server');
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from socket server');
    });

    // Cleanup on component unmount
    return () => {
      if (newSocket) {
        newSocket.emit('user-leave');
        newSocket.disconnect();
      }
    };
  }, [router]);

  const handleLeave = () => {
    if (socket) {
      socket.emit('user-leave');
      socket.disconnect();
    }
    localStorage.removeItem('whiteboardUser');
    document.cookie = 'whiteboardUser=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
    router.push('/login');
  };

  if (!user || isConnecting) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Connecting to whiteboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 px-4 py-2">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-semibold text-gray-900">Collaborative Whiteboard</h1>
            <div className="text-sm text-gray-600">
              Welcome, <span className="font-medium">{user.name}</span>
            </div>
          </div>
          
          {/* User presence indicator */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">
                {connectedUsers.length} user{connectedUsers.length !== 1 ? 's' : ''} online
              </span>
            </div>
            
            {/* Connected users list */}
            {connectedUsers.length > 0 && (
              <div className="flex items-center space-x-1">
                {connectedUsers.slice(0, 3).map((connectedUser, index) => (
                  <div
                    key={connectedUser.id}
                    className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-medium"
                    title={connectedUser.name}
                  >
                    {connectedUser.name.charAt(0).toUpperCase()}
                  </div>
                ))}
                {connectedUsers.length > 3 && (
                  <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white text-xs">
                    +{connectedUsers.length - 3}
                  </div>
                )}
              </div>
            )}
            
            <button
              onClick={handleLeave}
              className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
            >
              Leave
            </button>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <Toolbar socket={socket} />
      
      {/* Canvas */}
      <div className="flex-1 relative">
        <Canvas socket={socket} user={user} connectedUsers={connectedUsers} />
      </div>
    </div>
  );
}
