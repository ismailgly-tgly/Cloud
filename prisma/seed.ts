import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("admin123", 12);

  const user = await prisma.user.upsert({
    where: { email: "admin@pbn.local" },
    update: {},
    create: {
      email: "admin@pbn.local",
      password: hashedPassword,
      name: "Admin",
    },
  });

  const domain = await prisma.domain.upsert({
    where: { domain: "example-pbn.com" },
    update: {},
    create: {
      domain: "example-pbn.com",
      registrar: "Namecheap",
      expiresAt: new Date("2026-01-01"),
      status: "ACTIVE",
    },
  });

  const site = await prisma.site.upsert({
    where: { domainId: domain.id },
    update: {},
    create: {
      name: "Example PBN Site",
      domainId: domain.id,
      targetUrl: "https://my-main-site.com",
      userId: user.id,
      language: "tr",
    },
  });

  await prisma.post.create({
    data: {
      title: "Örnek İçerik",
      slug: "ornek-icerik",
      content: "<p>Bu bir örnek PBN içeriğidir.</p>",
      status: "PUBLISHED",
      publishedAt: new Date(),
      siteId: site.id,
      userId: user.id,
    },
  });

  await prisma.link.create({
    data: {
      sourceUrl: "https://example-pbn.com/ornek-icerik",
      targetUrl: "https://my-main-site.com",
      anchorText: "Ana site",
      siteId: site.id,
    },
  });

  console.log("Seed tamamlandı. Admin: admin@pbn.local / admin123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
