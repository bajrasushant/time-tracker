import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
    const userId = req.nextUrl.searchParams.get("userId");
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    try {
        const entries = await prisma.timeEntry.findMany({
            where: {
                userId,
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
