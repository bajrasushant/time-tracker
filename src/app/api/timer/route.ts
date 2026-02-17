import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        const { projectId, action } = await req.json();

        if (action === "start") {
            const runningTimer = await prisma.timeEntry.findFirst({
                where: { endTime: null },
            });

            if (runningTimer) {
                return NextResponse.json(
                    { error: "A timer is already running. Stop it first!" },
                    { status: 400 }
                );
            }

            const newEntry = await prisma.timeEntry.create({
                data: { projectId },
            });
            return NextResponse.json(newEntry);
        }

        if (action === "stop") {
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
    } catch (error) {
        return NextResponse.json({ error: "Timer action failed" }, { status: 500 });
    }
}

export async function GET() {
    const activeTimer = await prisma.timeEntry.findFirst({
        where: { endTime: null },
        include: { project: true }
    });
    return NextResponse.json(activeTimer || { active: false });
}
