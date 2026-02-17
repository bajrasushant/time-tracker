import { TimeEntry } from "@/types";
import { formatSeconds } from "@/lib/utils";

interface TimerCardProps {
    activeEntry: TimeEntry | null;
    elapsedSeconds: number;
    onStop: () => void;
}

export default function TimerCard({ activeEntry, elapsedSeconds, onStop }: TimerCardProps) {
    return (
        <section className="bg-white p-6 rounded-lg shadow-sm border h-full flex flex-col justify-center">
            <h2 className="text-lg font-semibold mb-4 text-slate-800">Active Timer</h2>

            {activeEntry ? (
                <div className="text-center space-y-6">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-widest text-blue-500 bg-blue-50 px-3 py-1 rounded-full">
                            Current Project
                        </span>
                        <p className="text-xl font-medium text-slate-700 mt-2">
                            {activeEntry.project?.name || "Ongoing Task"}
                        </p>
                    </div>

                    <div className="text-6xl font-mono font-bold text-slate-900 tabular-nums">
                        {formatSeconds(elapsedSeconds)}
                    </div>

                    <button
                        onClick={onStop}
                        className="w-full bg-red-500 hover:bg-red-600 text-white py-4 rounded-xl font-bold transition-all transform active:scale-95 shadow-lg shadow-red-100"
                    >
                        Stop Tracking
                    </button>
                </div>
            ) : (
                <div className="text-center py-12">
                    <div className="text-gray-200 text-6xl mb-4 flex justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <p className="text-gray-400 italic">No active timer found.</p>
                    <p className="text-xs text-gray-300 mt-2">Select a project to start tracking time.</p>
                </div>
            )}
        </section>
    );
}
