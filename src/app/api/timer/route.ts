import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const activeTimer = await prisma.timeEntry.findFirst({
        where: { endTime: null },
        include: { project: true }
    });
    return NextResponse.json(activeTimer || { active: false });
}
