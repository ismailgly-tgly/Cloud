import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import StatCard from "@/components/dashboard/StatCard";
import { formatDate, getDaysUntil } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const [domains, sites, posts, links] = await Promise.all([
    prisma.domain.count(),
    prisma.site.count({ where: { userId } }),
    prisma.post.count({ where: { userId } }),
    prisma.link.count({ where: { site: { userId } } }),
  ]);

  const expiringDomains = await prisma.domain.findMany({
    where: {
      expiresAt: { lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
      status: "ACTIVE",
    },
    orderBy: { expiresAt: "asc" },
    take: 5,
  });

  const recentPosts = await prisma.post.findMany({
    where: { userId },
    include: { site: { include: { domain: true } } },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">PBN ağınıza genel bakış</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Toplam Domain" value={domains} icon="🌐" />
        <StatCard title="Aktif Site" value={sites} icon="🏠" colorClass="text-green-600" />
        <StatCard title="İçerik" value={posts} icon="📝" colorClass="text-purple-600" />
        <StatCard title="Link" value={links} icon="🔗" colorClass="text-orange-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            Süresi Yaklaşan Domainler
          </h2>
          {expiringDomains.length === 0 ? (
            <p className="text-sm text-gray-400">Süresi yaklaşan domain yok.</p>
          ) : (
            <ul className="space-y-3">
              {expiringDomains.map((d) => {
                const days = d.expiresAt ? getDaysUntil(d.expiresAt) : null;
                return (
                  <li key={d.id} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">{d.domain}</span>
                    {d.expiresAt && (
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded ${
                          days !== null && days <= 7
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {days !== null && days <= 0
                          ? "Süresi doldu"
                          : `${days} gün kaldı`}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="card p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            Son Eklenen İçerikler
          </h2>
          {recentPosts.length === 0 ? (
            <p className="text-sm text-gray-400">Henüz içerik eklenmemiş.</p>
          ) : (
            <ul className="space-y-3">
              {recentPosts.map((p) => (
                <li key={p.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-700 truncate max-w-[200px]">
                      {p.title}
                    </p>
                    <p className="text-xs text-gray-400">{p.site.domain.domain}</p>
                  </div>
                  <span
                    className={
                      p.status === "PUBLISHED"
                        ? "badge-active"
                        : p.status === "DRAFT"
                        ? "badge-inactive"
                        : "badge-pending"
                    }
                  >
                    {p.status === "PUBLISHED"
                      ? "Yayında"
                      : p.status === "DRAFT"
                      ? "Taslak"
                      : "Zamanlanmış"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
