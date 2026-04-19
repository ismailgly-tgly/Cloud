"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

interface Props {
  domainId: string;
  domain: string;
}

export default function DomainActions({ domainId, domain }: Props) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm(`"${domain}" domainini silmek istediğinizden emin misiniz?`)) return;
    await fetch(`/api/domains/${domainId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <Link href={`/domains/${domainId}/edit`} className="text-xs text-gray-500 hover:text-brand-600">
        Düzenle
      </Link>
      <button onClick={handleDelete} className="text-xs text-red-500 hover:text-red-700">
        Sil
      </button>
    </div>
  );
}
