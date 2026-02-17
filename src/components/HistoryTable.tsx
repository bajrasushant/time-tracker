import { TimeEntry } from "@/types";
import { formatSeconds } from "@/lib/utils";

interface Props {
    entries: TimeEntry[];
}

export default function HistoryTable({ entries }: Props) {
    return (
        <section className="bg-white p-6 rounded-lg shadow-sm border overflow-hidden">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-black">
                📜 Time Entries History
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
                    <tbody className="divide-y divide-gray-100">
                        {entries.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="py-10 text-center text-gray-400 italic">
                                    No sessions recorded yet.
                                </td>
                            </tr>
                        ) : (
                            entries.map((entry) => (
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
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
