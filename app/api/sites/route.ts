import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const sites = await prisma.site.findMany({
    where: { userId: session.user!.id! },
    include: {
      domain: true,
      _count: { select: { posts: true, links: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(sites);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, domainId, theme, language, targetUrl, description } = body;

  if (!name || !domainId) {
    return NextResponse.json({ error: "Ad ve domain zorunlu" }, { status: 400 });
  }

  const domain = await prisma.domain.findUnique({ where: { id: domainId } });
  if (!domain) return NextResponse.json({ error: "Domain bulunamadı" }, { status: 404 });

  const existing = await prisma.site.findUnique({ where: { domainId } });
  if (existing) return NextResponse.json({ error: "Bu domain için zaten site var" }, { status: 409 });

  const site = await prisma.site.create({
    data: {
      name,
      domainId,
      theme: theme || "default",
      language: language || "tr",
      targetUrl: targetUrl || null,
      description: description || null,
      userId: session.user!.id!,
    },
  });
  return NextResponse.json(site, { status: 201 });
}
