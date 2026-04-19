import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const site = await prisma.site.findUnique({ where: { id } });
  if (!site || site.userId !== session.user!.id!) {
    return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });
  }

  const updated = await prisma.site.update({
    where: { id },
    data: {
      ...(body.name && { name: body.name }),
      ...(body.theme && { theme: body.theme }),
      ...(body.language && { language: body.language }),
      ...(body.targetUrl !== undefined && { targetUrl: body.targetUrl || null }),
      ...(body.description !== undefined && { description: body.description || null }),
      ...(body.isActive !== undefined && { isActive: body.isActive }),
    },
  });
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const site = await prisma.site.findUnique({ where: { id } });
  if (!site || site.userId !== session.user!.id!) {
    return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });
  }

  await prisma.site.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
