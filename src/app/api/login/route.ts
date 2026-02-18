import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
    const { username } = await req.json();

    if (!username || username.length < 3) {
        return NextResponse.json({ error: "Invalid username" }, { status: 400 });
    }

    const user = await prisma.user.upsert({
        where: { username: username.trim() },
        update: {},
        create: { username: username.trim() },
    });

    return NextResponse.json(user);
}
