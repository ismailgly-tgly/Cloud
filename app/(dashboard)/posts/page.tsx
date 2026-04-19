import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import PostActions from "./PostActions";

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ siteId?: string }>;
}) {
  const session = await auth();
  const { siteId } = await searchParams;

  const posts = await prisma.post.findMany({
    where: {
      userId: session!.user!.id!,
      ...(siteId && { siteId }),
    },
    include: { site: { include: { domain: true } } },
    orderBy: { createdAt: "desc" },
  });

  const sites = await prisma.site.findMany({
    where: { userId: session!.user!.id! },
    include: { domain: true },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">İçerikler</h1>
          <p className="text-gray-500 text-sm mt-1">{posts.length} içerik</p>
        </div>
        <Link href="/posts/new" className="btn-primary">
          + İçerik Ekle
        </Link>
      </div>

      {sites.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <Link
            href="/posts"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
              !siteId
                ? "bg-brand-600 text-white border-brand-600"
                : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
            }`}
          >
            Tümü
          </Link>
          {sites.map((s) => (
            <Link
              key={s.id}
              href={`/posts?siteId=${s.id}`}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                siteId === s.id
                  ? "bg-brand-600 text-white border-brand-600"
                  : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
              }`}
            >
              {s.domain.domain}
            </Link>
          ))}
        </div>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Başlık</th>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Site</th>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Durum</th>
              <th className="text-left px-6 py-3 font-medium text-gray-500">Tarih</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {posts.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                  Henüz içerik eklenmemiş.{" "}
                  <Link href="/posts/new" className="text-brand-600 underline">İlk içeriği ekle</Link>
                </td>
              </tr>
            ) : (
              posts.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    <div className="max-w-[300px]">
                      <p className="truncate">{p.title}</p>
                      <p className="text-xs text-gray-400 font-normal">/{p.slug}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{p.site.domain.domain}</td>
                  <td className="px-6 py-4">
                    <span
                      className={
                        p.status === "PUBLISHED"
                          ? "badge-active"
                          : p.status === "DRAFT"
                          ? "badge-inactive"
                          : "badge-pending"
                      }
                    >
                      {p.status === "PUBLISHED" ? "Yayında" : p.status === "DRAFT" ? "Taslak" : "Zamanlanmış"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{formatDate(p.createdAt)}</td>
                  <td className="px-6 py-4">
                    <PostActions postId={p.id} postTitle={p.title} />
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
