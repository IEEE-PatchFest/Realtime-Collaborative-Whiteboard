"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Canvas from "../../../components/Canvas"; 

export default function RoomPage({ params }) {
  const { roomId } = params;
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("wb_user");
    if (!savedUser) {
      router.push("/");
    } else {
      setUser(JSON.parse(savedUser));
    }
  }, [router]);

  if (!user) return null;

  return (
    <main className="h-screen w-screen overflow-hidden relative">
      <Canvas roomId={roomId} />
      
      <div className="absolute top-4 right-4 bg-white px-4 py-2 rounded-full shadow-md z-10 flex items-center gap-2 border border-gray-200">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <div className="flex flex-col">
             <span className="font-bold text-gray-700 text-xs">{user.name}</span>
             <span className="text-[10px] text-gray-400">Room: {roomId}</span>
          </div>
      </div>
    </main>
  );
}