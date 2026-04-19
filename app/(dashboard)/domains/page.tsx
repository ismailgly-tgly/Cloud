import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { formatDate, getDaysUntil } from "@/lib/utils";
import DomainActions from "./DomainActions";

export default async function DomainsPage() {
  const domains = await prisma.domain.findMany({
    include: { site: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Domainler</h1>
          <p className="text-gray-500 text-sm mt-1">{domains.length} domain kayıtlı</p>
        </div>
        <Link href="/domains/new" className="btn-primary">
          + Domain Ekle
        </Link>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Domain</th>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Registrar</th>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Bitiş</th>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Durum</th>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Site</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {domains.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                  Henüz domain eklenmemiş.{" "}
                  <Link href="/domains/new" className="text-brand-600 underline">
                    İlk domaini ekle
                  </Link>
                </td>
              </tr>
            ) : (
              domains.map((d) => {
                const days = d.expiresAt ? getDaysUntil(d.expiresAt) : null;
                return (
                  <tr key={d.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{d.domain}</td>
                    <td className="px-6 py-4 text-gray-500">{d.registrar || "—"}</td>
                    <td className="px-6 py-4 text-gray-500">
                      {d.expiresAt ? (
                        <span className={days !== null && days <= 30 ? "text-red-600 font-medium" : ""}>
                          {formatDate(d.expiresAt)}
                          {days !== null && days <= 30 && ` (${days}g)`}
                        </span>
                      ) : "—"}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={
                          d.status === "ACTIVE"
                            ? "badge-active"
                            : d.status === "EXPIRED"
                            ? "badge-inactive"
                            : "badge-pending"
                        }
                      >
                        {d.status === "ACTIVE" ? "Aktif" : d.status === "EXPIRED" ? "Süresi Doldu" : "Beklemede"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">
                      {d.site ? (
                        <Link href={`/sites/${d.site.id}`} className="text-brand-600 hover:underline">
                          {d.site.name}
                        </Link>
                      ) : (
                        <Link href={`/sites/new?domainId=${d.id}`} className="text-gray-400 hover:text-brand-600 text-xs">
                          + Site oluştur
                        </Link>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <DomainActions domainId={d.id} domain={d.domain} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
