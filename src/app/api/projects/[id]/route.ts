import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
    try {
        const param = await params;
        const { name, isDelete } = await req.json();

        if (isDelete) {
            await prisma.project.update({
                where: { id: param.id },
                data: { deletedAt: new Date() },
            });
            return NextResponse.json({ message: "Project deleted." });
        }

        const updated = await prisma.project.update({
            where: { id: param.id },
            data: { name },
        });
        return NextResponse.json(updated);
    } catch (error) {
        return NextResponse.json({ error: "Update failed." }, { status: 500 });
    }
}
