import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const projects = await prisma.project.findMany({
            where: { deletedAt: null },
            include: {
                timeEntries: true,
            },
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json(projects);
    } catch (error) {
        return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const { name } = await req.json();

        if (!name || name.trim() === "") {
            return NextResponse.json({ error: "Project name is required" }, { status: 400 });
        }

        if (name.trim().length < 3) {
            return NextResponse.json(
                { error: "Project name must be at least 3 characters." },
                { status: 400 }
            );
        }

        const project = await prisma.project.create({
            data: { name },
        });

        return NextResponse.json(project);
    } catch (error) {
        return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
    }
}
