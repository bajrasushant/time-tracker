"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Project, TimeEntry } from "@/types/index";
import LoadingScreen from "@/components/LoadingScreen";
import ProjectList from "@/components/ProjectList";
import TimerCard from "@/components/TimerCard";
import HistoryTable from "@/components/HistoryTable";
import { useAuth } from "@/context/AuthContext";

export default function Dashboard() {
    const [loading, setLoading] = useState(true);

    const { userId, username, isLoading, logout } = useAuth();
    const router = useRouter();

    const [projects, setProjects] = useState<Project[]>([]);
    const [entries, setEntries] = useState<TimeEntry[]>([]);
    const [activeEntry, setActiveEntry] = useState<TimeEntry | null>(null);
    const [elapsedSeconds, setElapsedSeconds] = useState(0);

    const fetchData = async () => {
        if (!userId) return;
        try {
            const [pRes, eRes, tRes] = await Promise.all([
                fetch(`/api/projects?userId=${userId}`),
                fetch(`/api/timer/entries?userId=${userId}`),
                fetch(`/api/timer?userId=${userId}`)
            ]);

            const pData = await pRes.json();
            const eData = await eRes.json();
            const tData = await tRes.json();

            setProjects(pData);
            setEntries(eData);

            if (tData?.id) {
                setActiveEntry(tData);
                const start = new Date(tData.startTime).getTime();
                setElapsedSeconds(Math.floor((Date.now() - start) / 1000));
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!isLoading && !userId) {
            window.location.href = "/";
        }

        fetchData();
    }, [userId, isLoading]);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (activeEntry) {
            interval = setInterval(() => setElapsedSeconds(prev => prev + 1), 1000);
        }
        return () => clearInterval(interval);
    }, [activeEntry]);

    const handleTimerAction = async (action: "start" | "stop", projectId?: string) => {
        try {
            const response = await fetch(`/api/timer/${action}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: action === "start" ? JSON.stringify({ projectId, userId }) : JSON.stringify({ userId })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Failed to update timer");
            }

            if (action === "stop") {
                setActiveEntry(null);
                setElapsedSeconds(0);
            }

            await fetchData();
        } catch (err) {
            console.error("Timer Error:", err);
            alert(err instanceof Error ? err.message : "An unknown error occurred");
        }
    };

    if (loading) return <LoadingScreen />;

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white border-b px-8 py-4 flex justify-between items-center">
                <h1 className="text-xl font-bold text-blue-600">TimeTracker</h1>
                <div className="flex items-center gap-4">
                    <span className="text-gray-600 truncate">Welcome, <strong>{username}</strong></span>
                    <button onClick={() => { localStorage.clear(); router.push("/"); }} className="text-sm text-red-500">Logout</button>
                </div>
            </header>

            <main className="max-w-5xl mx-auto p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <ProjectList
                        projects={projects}
                        onRefresh={fetchData}
                        onStart={(id: string) => handleTimerAction("start", id)}
                        activeEntry={activeEntry}
                    />
                    <TimerCard
                        activeEntry={activeEntry}
                        elapsedSeconds={elapsedSeconds}
                        onStop={() => handleTimerAction("stop")}
                    />
                </div>
                <HistoryTable entries={entries} />
            </main>
        </div>
    );
}
