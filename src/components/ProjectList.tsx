import { Project, TimeEntry } from "@/types";
import { formatSeconds } from "@/lib/utils";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

interface Props {
    projects: Project[];
    activeEntry: TimeEntry | null;
    onRefresh: () => void;
    onStart: (id: string) => void;
}

export default function ProjectList({ projects, activeEntry, onRefresh, onStart }: Props) {
    const { userId } = useAuth();
    const [newProjectName, setNewProjectName] = useState("");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState("");

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();

        if (newProjectName.trim().length < 3) {
            alert("Project name must be at least 3 characters.");
            return;
        }

        const res = await fetch("/api/projects", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: newProjectName,
                userId
            }),
        });
        if (res.ok) { setNewProjectName(""); onRefresh(); }
    };

    const handleUpdate = async (id: string, name: string, isDelete = false) => {
        const res = await fetch(`/api/projects/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, isDelete, userId }),
        });

        if (res.ok) {
            setEditingId(null);
            onRefresh();
        }
    };

    return (
        <section className="bg-white p-6 rounded-lg shadow-sm border">
            <h2 className="text-lg font-semibold mb-4 text-black">Projects</h2>
            <form onSubmit={handleCreate} className="flex gap-2 mb-6">
                <input
                    className="flex-1 p-2 border rounded text-black"
                    placeholder="New Project..."
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                />
                <button className="bg-blue-600 text-white px-4 py-2 rounded">Add</button>
            </form>
            <div className="space-y-3">
                {projects.map(p => (
                    <div key={p.id} className="p-3 border rounded bg-gray-50 border-gray-200">
                        {editingId === p.id ? (
                            <div className="flex gap-2">
                                <input
                                    className="flex-1 border p-1 rounded text-black outline-blue-500"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    autoFocus
                                />
                                <button onClick={() => handleUpdate(p.id, editName)} className="text-green-600 font-medium">Save</button>
                                <button onClick={() => setEditingId(null)} className="text-gray-400">Cancel</button>
                            </div>
                        ) : (
                            <div className="flex justify-between items-center">
                                <div className="text-black">
                                    <h3 className="font-bold text-black truncate max-w-[200px]" title={p.name}>
                                        {p.name}
                                    </h3>
                                    <p className="text-xs text-gray-500">
                                        Total: {formatSeconds(p.timeEntries?.reduce((a, b) => a + (b.durationSeconds || 0), 0) || 0)}
                                    </p>
                                </div>
                                <div className="flex gap-3 items-center">
                                    <button
                                        onClick={() => { setEditingId(p.id); setEditName(p.name); }}
                                        className="text-xs text-gray-400 hover:text-blue-600 transition-colors"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleUpdate(p.id, "", true)}
                                        className="text-xs text-gray-400 hover:text-red-600 transition-colors"
                                    >
                                        Archive
                                    </button>
                                    <button
                                        disabled={!!activeEntry}
                                        onClick={() => onStart(p.id)}
                                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm disabled:bg-gray-300 hover:bg-blue-700 transition-colors"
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
    );
}
