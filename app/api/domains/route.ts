import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const domains = await prisma.domain.findMany({
    include: { site: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(domains);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { domain, registrar, expiresAt, notes } = body;

  if (!domain) return NextResponse.json({ error: "Domain zorunlu" }, { status: 400 });

  const existing = await prisma.domain.findUnique({ where: { domain } });
  if (existing) return NextResponse.json({ error: "Domain zaten kayıtlı" }, { status: 409 });

  const created = await prisma.domain.create({
    data: {
      domain,
      registrar: registrar || null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      notes: notes || null,
    },
  });
  return NextResponse.json(created, { status: 201 });
}
