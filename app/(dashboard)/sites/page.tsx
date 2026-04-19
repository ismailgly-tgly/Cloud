import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import SiteActions from "./SiteActions";

export default async function SitesPage() {
  const session = await auth();
  const sites = await prisma.site.findMany({
    where: { userId: session!.user!.id! },
    include: {
      domain: true,
      _count: { select: { posts: true, links: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Siteler</h1>
          <p className="text-gray-500 text-sm mt-1">{sites.length} site kayıtlı</p>
        </div>
        <Link href="/sites/new" className="btn-primary">
          + Site Ekle
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sites.length === 0 ? (
          <div className="col-span-3 card p-12 text-center text-gray-400">
            Henüz site eklenmemiş.{" "}
            <Link href="/sites/new" className="text-brand-600 underline">İlk siteyi ekle</Link>
          </div>
        ) : (
          sites.map((site) => (
            <div key={site.id} className="card p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{site.name}</h3>
                  <p className="text-sm text-gray-500">{site.domain.domain}</p>
                </div>
                <span className={site.isActive ? "badge-active" : "badge-inactive"}>
                  {site.isActive ? "Aktif" : "Pasif"}
                </span>
              </div>

              {site.targetUrl && (
                <div>
                  <p className="text-xs text-gray-400">Hedef URL</p>
                  <p className="text-sm text-gray-700 truncate">{site.targetUrl}</p>
                </div>
              )}

              <div className="flex gap-4 text-sm text-gray-500">
                <span>📝 {site._count.posts} içerik</span>
                <span>🔗 {site._count.links} link</span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <Link href={`/posts?siteId=${site.id}`} className="text-xs text-brand-600 hover:underline">
                  İçerikleri gör
                </Link>
                <SiteActions siteId={site.id} siteName={site.name} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
