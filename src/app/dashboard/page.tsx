"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Project, TimeEntry } from "../types/index";
import { formatSeconds } from "@/lib/utils";

export default function Dashboard() {
    const [username, setUsername] = useState("");
    const router = useRouter();

    const [projects, setProjects] = useState<Project[]>([]);
    const [newProjectName, setNewProjectName] = useState("");

    const [entries, setEntries] = useState<TimeEntry[]>([]);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState("");

    const [activeEntry, setActiveEntry] = useState<TimeEntry | null>(null);
    const [elapsedSeconds, setElapsedSeconds] = useState(0);

    const fetchProjects = async () => {
        const res = await fetch("/api/projects");
        const data = await res.json();
        setProjects(data);
    };

    const fetchEntries = async () => {
        const res = await fetch("/api/timer/entries");
        const data = await res.json();
        setEntries(data);
    };

    useEffect(() => {
        fetchProjects();
        fetchEntries();
    }, []);

    useEffect(() => {
        const checkActiveTimer = async () => {
            const res = await fetch("/api/timer");
            const data = await res.json();
            if (data && data.id) {
                setActiveEntry(data);
                const start = new Date(data.startTime).getTime();
                const now = new Date().getTime();
                setElapsedSeconds(Math.floor((now - start) / 1000));
            }
        };
        checkActiveTimer();
    }, []);

    useEffect(() => {
        let interval: NodeJS.Timeout;

        if (activeEntry) {
            interval = setInterval(() => {
                setElapsedSeconds((prev) => prev + 1);
            }, 1000);
        }

        return () => clearInterval(interval);
    }, [activeEntry]);


    const handleCreateProject = async (e: React.FormEvent) => {
        e.preventDefault();

        const res = await fetch("/api/projects", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: newProjectName }),
        });

        if (res.ok) {
            setNewProjectName("");
            fetchProjects();
        } else {
            const error = await res.json();
            alert(error.error);
        }
    };

    const handleUpdateProject = async (id: string, name: string, isDelete = false) => {
        const res = await fetch(`/api/projects/${id}`, {
            method: "PUT",
            body: JSON.stringify({ name, isDelete }),
        });

        if (res.ok) {
            setEditingId(null);
            fetchProjects();
        }
    };

    useEffect(() => {
        const storedUser = localStorage.getItem("username");
        if (!storedUser) {
            router.push("/");
        } else {
            setUsername(storedUser);
        }
    }, [router]);

    const handleTimerAction = async (action: "start" | "stop", projectId?: string) => {
        try {
            const url = `/api/timer/${action}`;
            const options: RequestInit = {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                ...(action === "start" && { body: JSON.stringify({ projectId }) })
            };

            const res = await fetch(url, options);
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Something went wrong");
            }

            if (action === "start") {
                setActiveEntry(data);
            } else {
                setActiveEntry(null);
                fetchProjects();
                fetchEntries();
            }

            setElapsedSeconds(0);

        } catch (error: any) {
            alert(error.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white border-b px-8 py-4 flex justify-between items-center">
                <h1 className="text-xl font-bold text-blue-600">TimeTracker</h1>
                <div className="flex items-center gap-4">
                    <span className="text-gray-600">Welcome, <strong>{username}</strong></span>
                    <button
                        onClick={() => { localStorage.clear(); router.push("/"); }}
                        className="text-sm text-red-500 hover:underline"
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className="max-w-5xl mx-auto p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <section className="bg-white p-6 rounded-lg shadow-sm border">
                        <h2 className="text-lg font-semibold mb-4">Projects</h2>

                        <form onSubmit={handleCreateProject} className="flex gap-2 mb-6">
                            <input
                                type="text"
                                className="flex-1 p-2 border rounded text-black"
                                placeholder="Project Name"
                                value={newProjectName}
                                onChange={(e) => setNewProjectName(e.target.value)}
                            />
                            <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                                Add
                            </button>
                        </form>

                        <div className="space-y-3">
                            {projects.map((project: Project) => (
                                <div key={project.id} className="p-4 border rounded bg-gray-50 mb-3">
                                    {editingId === project.id ? (
                                        <div className="flex gap-2">
                                            <input
                                                className="flex-1 border p-1 rounded text-black"
                                                value={editName}
                                                onChange={(e) => setEditName(e.target.value)}
                                            />
                                            <button onClick={() => handleUpdateProject(project.id, editName)} className="text-green-600">Save</button>
                                            <button onClick={() => setEditingId(null)} className="text-gray-400">Cancel</button>
                                        </div>
                                    ) : (
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <h3 className="font-bold">{project.name}</h3>
                                                <p className="text-xs text-gray-500">
                                                    Total: {formatSeconds(project.timeEntries?.reduce((acc, curr) => acc + (curr.durationSeconds || 0), 0) || 0)}
                                                </p>
                                            </div>
                                            <div className="flex gap-3 items-center">
                                                <button
                                                    onClick={() => { setEditingId(project.id); setEditName(project.name); }}
                                                    className="text-xs text-gray-400 hover:text-blue-600"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleUpdateProject(project.id, "", true)}
                                                    className="text-xs text-gray-400 hover:text-red-600"
                                                >
                                                    Delete
                                                </button>
                                                <button
                                                    disabled={!!activeEntry}
                                                    onClick={() => handleTimerAction("start", project.id)}
                                                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm disabled:bg-gray-300"
                                                >
                                                    Start
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="bg-white p-6 rounded-lg shadow-sm border">
                        <h2 className="text-lg font-semibold mb-4">Active Timer</h2>

                        {activeEntry ? (
                            <div className="text-center space-y-4">
                                {/* Show which project we are tracking */}
                                <p className="text-sm text-blue-600 font-medium bg-blue-50 py-1 px-3 rounded-full inline-block">
                                    Tracking: {activeEntry.project?.name || "Active Session"}
                                </p>

                                {/* THE TICKING CLOCK */}
                                <div className="text-5xl font-mono py-6 text-slate-800 tracking-wider">
                                    {formatSeconds(elapsedSeconds)}
                                </div>

                                <button
                                    onClick={() => handleTimerAction("stop", undefined)}
                                    className="w-full bg-red-500 text-white py-3 rounded-lg font-bold hover:bg-red-600 transition-colors shadow-lg shadow-red-100"
                                >
                                    Stop Timer
                                </button>
                            </div>
                        ) : (
                            <div className="text-center py-10">
                                <div className="text-gray-300 text-5xl mb-4">⏱</div>
                                <p className="text-gray-400 italic">No timer running. Start one from a project!</p>
                            </div>
                        )}
                    </section>

                    <section className="mt-12 bg-white p-6 rounded-lg shadow-sm border">
                        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <span className="text-2xl">📜</span> Time Entries History
                        </h2>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b text-gray-400 text-sm uppercase tracking-wider">
                                        <th className="pb-3 font-medium">Project</th>
                                        <th className="pb-3 font-medium">Date</th>
                                        <th className="pb-3 font-medium">Start / End</th>
                                        <th className="pb-3 font-medium text-right">Duration</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {entries.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="py-8 text-center text-gray-400 italic">
                                                No entries recorded yet. Time to get to work!
                                            </td>
                                        </tr>
                                    )}
                                    {entries.map((entry) => (
                                        <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="py-4 font-semibold text-slate-700">
                                                {entry.project?.name || "Deleted Project"}
                                            </td>
                                            <td className="py-4 text-sm text-gray-600">
                                                {new Date(entry.startTime).toLocaleDateString()}
                                            </td>
                                            <td className="py-4 text-sm text-gray-500 font-mono">
                                                {new Date(entry.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {" "}
                                                {entry.endTime && new Date(entry.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </td>
                                            <td className="py-4 text-right font-mono font-bold text-blue-600">
                                                {formatSeconds(entry.durationSeconds || 0)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}
