import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    const activeTimer = await prisma.timeEntry.findFirst({
        where: { endTime: null },
    });

    if (!activeTimer) {
        return NextResponse.json({ error: "No active timer found" }, { status: 400 });
    }

    const stopTime = new Date();
    const durationSeconds = Math.floor(
        (stopTime.getTime() - new Date(activeTimer.startTime).getTime()) / 1000
    );

    const updatedEntry = await prisma.timeEntry.update({
        where: { id: activeTimer.id },
        data: {
            endTime: stopTime,
            durationSeconds: durationSeconds,
        },
    });

    return NextResponse.json(updatedEntry);
}
