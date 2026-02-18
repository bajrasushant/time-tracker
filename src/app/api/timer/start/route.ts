import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        const { projectId, userId } = await req.json();

        const runningTimer = await prisma.timeEntry.findFirst({
            where: { userId, endTime: null },
        });

        if (runningTimer) {
            return NextResponse.json(
                { error: "A timer is already running. Stop it first!" },
                { status: 400 }
            );
        }

        const newEntry = await prisma.timeEntry.create({
            data: { projectId, userId, startTime: new Date() },
        });
        return NextResponse.json(newEntry);

    } catch (error) {
        return NextResponse.json({ error: "Timer action failed" }, { status: 500 });
    }
}

