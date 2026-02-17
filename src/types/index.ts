export type Project = {
    id: string;
    name: string;
    createdAt: Date;
    deletedAt: Date | null;
    timeEntries?: TimeEntry[];
}

export type TimeEntry = {
    id: string;
    projectId: string;
    startTime: string;
    endTime: string | null;
    durationSeconds: number | null;
    project?: Project;
}
