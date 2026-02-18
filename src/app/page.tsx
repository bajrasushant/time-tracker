"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import LoadingScreen from "@/components/LoadingScreen";

export default function LoginPage() {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isChecking, setIsChecking] = useState(true);

  const router = useRouter();

  useEffect(() => {
    if (localStorage.getItem("username")) {
      router.push("/dashboard");
    }
    else {
      setIsChecking(false);
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      setError("Name must be at least 3 characters.");
      return;
    }
    const res = await fetch("/api/login", {
      method: "POST",
      body: JSON.stringify({ username: name }),
    });

    if (res.ok) {
      const user = await res.json();
      localStorage.setItem("userId", user.id);
      localStorage.setItem("username", user.username);
      router.push("/dashboard");
    }
    localStorage.setItem("username", name);
    router.push("/dashboard");
  };

  if (isChecking) return <LoadingScreen />

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 w-full max-w-md p-8 bg-white rounded-lg shadow-md border">
        <h1 className="text-2xl font-bold mb-6 text-center">Time Tracker</h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">User Name</label>
            <input
              type="text"
              maxLength={50}
              className="w-full p-2 border rounded text-black"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
            />
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
          >
            Start Tracking
          </button>
        </form>
      </div>
    </main>
  );
}
