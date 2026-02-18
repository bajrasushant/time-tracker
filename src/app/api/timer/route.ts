import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
    const userId = req.nextUrl.searchParams.get("userId");

    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const activeTimer = await prisma.timeEntry.findFirst({
        where: { userId, endTime: null },
        include: { project: true }
    });
    return NextResponse.json(activeTimer || { active: false });
}
