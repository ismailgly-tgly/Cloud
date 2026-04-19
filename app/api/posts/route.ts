import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const siteId = searchParams.get("siteId");

  const posts = await prisma.post.findMany({
    where: {
      userId: session.user!.id!,
      ...(siteId && { siteId }),
    },
    include: { site: { include: { domain: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(posts);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { title, content, siteId, status, excerpt, publishedAt } = body;

  if (!title || !content || !siteId) {
    return NextResponse.json({ error: "Başlık, içerik ve site zorunlu" }, { status: 400 });
  }

  const site = await prisma.site.findUnique({ where: { id: siteId } });
  if (!site || site.userId !== session.user!.id!) {
    return NextResponse.json({ error: "Site bulunamadı" }, { status: 404 });
  }

  const baseSlug = slugify(title);
  let slug = baseSlug;
  let i = 1;
  while (await prisma.post.findUnique({ where: { siteId_slug: { siteId, slug } } })) {
    slug = `${baseSlug}-${i++}`;
  }

  const post = await prisma.post.create({
    data: {
      title,
      slug,
      content,
      excerpt: excerpt || null,
      status: status || "DRAFT",
      publishedAt: status === "PUBLISHED" ? (publishedAt ? new Date(publishedAt) : new Date()) : null,
      siteId,
      userId: session.user!.id!,
    },
  });
  return NextResponse.json(post, { status: 201 });
}
