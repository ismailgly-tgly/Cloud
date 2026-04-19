import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const siteId = searchParams.get("siteId");

  const links = await prisma.link.findMany({
    where: {
      site: { userId: session.user!.id! },
      ...(siteId && { siteId }),
    },
    include: { site: { include: { domain: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(links);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { siteId, sourceUrl, targetUrl, anchorText, notes } = body;

  if (!siteId || !sourceUrl || !targetUrl || !anchorText) {
    return NextResponse.json({ error: "Site, kaynak URL, hedef URL ve anchor text zorunlu" }, { status: 400 });
  }

  const site = await prisma.site.findUnique({ where: { id: siteId } });
  if (!site || site.userId !== session.user!.id!) {
    return NextResponse.json({ error: "Site bulunamadı" }, { status: 404 });
  }

  const link = await prisma.link.create({
    data: { siteId, sourceUrl, targetUrl, anchorText, notes: notes || null },
  });
  return NextResponse.json(link, { status: 201 });
}
