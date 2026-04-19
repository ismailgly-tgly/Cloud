import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const link = await prisma.link.findUnique({ where: { id }, include: { site: true } });
  if (!link || link.site.userId !== session.user!.id!) {
    return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });
  }

  const updated = await prisma.link.update({
    where: { id },
    data: {
      ...(body.sourceUrl && { sourceUrl: body.sourceUrl }),
      ...(body.targetUrl && { targetUrl: body.targetUrl }),
      ...(body.anchorText && { anchorText: body.anchorText }),
      ...(body.isActive !== undefined && { isActive: body.isActive }),
      ...(body.notes !== undefined && { notes: body.notes || null }),
    },
  });
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const link = await prisma.link.findUnique({ where: { id }, include: { site: true } });
  if (!link || link.site.userId !== session.user!.id!) {
    return NextResponse.json({ error: "Bulunamadı" }, { status: 404 });
  }

  await prisma.link.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
