import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const entries = await prisma.timeEntry.findMany({
            where: {
                endTime: { not: null },
            },
            include: {
                project: true,
            },
            orderBy: {
                startTime: "desc",
            },
        });

        return NextResponse.json(entries);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch entries" }, { status: 500 });
    }
}
