"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState("");

  useEffect(() => {
    const savedUser = localStorage.getItem("wb_user");
    if (savedUser) {
      setName(JSON.parse(savedUser).name);
    }
    setRoomId(Math.random().toString(36).substring(2, 7));
  }, []);

  const handleJoin = (e) => {
    e.preventDefault();
    if (!name.trim() || !roomId.trim()) return;

    localStorage.setItem("wb_user", JSON.stringify({ name, id: Date.now() }));
    
    router.push(`/board/${roomId}`);
  };

  return (
    <main className="h-screen w-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md text-center border border-gray-200">
        <h1 className="text-4xl font-extrabold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">PatchFest Board</h1>
        <p className="text-gray-500 mb-8">Collaborative Real-Time Whiteboard</p>
        
        <form onSubmit={handleJoin} className="flex flex-col gap-4 text-left">
          
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Display Name</label>
            <input
              type="text"
              placeholder="e.g. Tony Stark"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Room ID</label>
            <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Room Code"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none font-mono"
                />
                <button 
                  type="button"
                  onClick={() => setRoomId(Math.random().toString(36).substring(2, 7))}
                  className="px-3 bg-gray-200 rounded-lg hover:bg-gray-300 text-xl"
                  title="Generate Random"
                >
                  🎲
                </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={!name.trim() || !roomId.trim()}
            className="w-full py-4 mt-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold hover:shadow-lg hover:scale-[1.02] transition-all disabled:opacity-50 disabled:scale-100"
          >
            Enter Room →
          </button>
        </form>
      </div>
    </main>
  );
}