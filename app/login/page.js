'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Login() {
  const [guestName, setGuestName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Check if user is already logged in
    const existingUser = localStorage.getItem('whiteboardUser');
    if (existingUser) {
      router.push('/board');
    }
  }, [router]);

  const generateGuestName = () => {
    const adj = ['Creative', 'Artistic', 'Brilliant', 'Clever', 'Quick', 'Smart', 'Bold', 'Bright'];
    const nouns = ['Artist', 'Designer', 'Creator', 'Drawer', 'Sketcher', 'Painter', 'Doodler', 'Illustrator'];
    const randomAdj = adj[Math.floor(Math.random() * adj.length)];
    const randomNoun = nouns[Math.floor(Math.random() * nouns.length)];
    const num = Math.floor(Math.random() * 1000);
    return `${randomAdj}${randomNoun}${num}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!guestName.trim()) return;

    setIsLoading(true);

    // create user with unique id
    const userData = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: guestName.trim(),
      joinedAt: new Date().toISOString()
    };

    // save to local storage and cookie
    localStorage.setItem('whiteboardUser', JSON.stringify(userData));
    document.cookie = `whiteboardUser=${encodeURIComponent(JSON.stringify(userData))}; path=/; max-age=${7 * 24 * 60 * 60}`;

    setIsLoading(false);
    router.push('/board');
  };

  const handleQuickJoin = () => {
    setGuestName(generateGuestName());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Join Whiteboard</h1>
          <p className="text-gray-600">Enter your name to start collaborating</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="guestName" className="block text-sm font-medium text-gray-700 mb-1">
              Your Name
            </label>
            <input
              type="text"
              id="guestName"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Enter your name..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              maxLength={30}
              required
            />
          </div>

          <button
            type="submit"
            disabled={!guestName.trim() || isLoading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Joining...' : 'Join Board'}
          </button>

          <div className="text-center">
            <span className="text-gray-400 text-sm">or</span>
          </div>

          <button
            type="button"
            onClick={handleQuickJoin}
            className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
          >
            Generate Random Name
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            No account needed. Your name will be visible to other users on the board.
          </p>
        </div>
      </div>
    </div>
  );
}