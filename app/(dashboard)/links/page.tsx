import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import LinkActions from "./LinkActions";

export default async function LinksPage() {
  const session = await auth();
  const links = await prisma.link.findMany({
    where: { site: { userId: session!.user!.id! } },
    include: { site: { include: { domain: true } } },
    orderBy: { createdAt: "desc" },
  });

  const targetGroups = links.reduce<Record<string, number>>((acc, l) => {
    acc[l.targetUrl] = (acc[l.targetUrl] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Linkler</h1>
          <p className="text-gray-500 text-sm mt-1">{links.length} link, {Object.keys(targetGroups).length} hedef URL</p>
        </div>
        <Link href="/links/new" className="btn-primary">
          + Link Ekle
        </Link>
      </div>

      {Object.keys(targetGroups).length > 0 && (
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Hedef URL Özeti</h2>
          <div className="flex flex-wrap gap-2">
            {Object.entries(targetGroups).map(([url, count]) => (
              <div key={url} className="flex items-center gap-1.5 bg-gray-100 rounded-lg px-3 py-1.5 text-xs">
                <span className="text-gray-500 truncate max-w-[200px]">{url}</span>
                <span className="font-semibold text-brand-600">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Kaynak</th>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Hedef URL</th>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Anchor</th>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Site</th>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Durum</th>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Tarih</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {links.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                  Henüz link eklenmemiş.{" "}
                  <Link href="/links/new" className="text-brand-600 underline">İlk linki ekle</Link>
                </td>
              </tr>
            ) : (
              links.map((l) => (
                <tr key={l.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-600 max-w-[180px]">
                    <span className="truncate block text-xs">{l.sourceUrl}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-600 max-w-[180px]">
                    <span className="truncate block text-xs">{l.targetUrl}</span>
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">{l.anchorText}</td>
                  <td className="px-6 py-4 text-gray-500">{l.site.domain.domain}</td>
                  <td className="px-6 py-4">
                    <span className={l.isActive ? "badge-active" : "badge-inactive"}>
                      {l.isActive ? "Aktif" : "Pasif"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{formatDate(l.createdAt)}</td>
                  <td className="px-6 py-4">
                    <LinkActions linkId={l.id} isActive={l.isActive} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
