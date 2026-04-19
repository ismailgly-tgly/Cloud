"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SiteActions({ siteId, siteName }: { siteId: string; siteName: string }) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm(`"${siteName}" sitesini silmek istediğinizden emin misiniz?`)) return;
    await fetch(`/api/sites/${siteId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <Link href={`/sites/${siteId}/edit`} className="text-xs text-gray-500 hover:text-brand-600">
        Düzenle
      </Link>
      <button onClick={handleDelete} className="text-xs text-red-500 hover:text-red-700">
        Sil
      </button>
    </div>
  );
}
