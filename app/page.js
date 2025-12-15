"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import GuestLogin from "@/components/GuestLogin";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    
    const savedUser = localStorage.getItem("wb_user");
    if (savedUser) {
      router.push("/board");
    }
  }, [router]);

  const handleJoin = (username) => {
    const userData = { name: username, id: Date.now().toString() };
    
   
    localStorage.setItem("wb_user", JSON.stringify(userData));

    router.push("/board");
  };

  return (
    <main className="h-screen w-screen flex items-center justify-center bg-gray-100">
      <GuestLogin onJoin={handleJoin} />
    </main>
  );
}