"use client";

import { useRouter } from "next/navigation";

export default function LinkActions({ linkId, isActive }: { linkId: string; isActive: boolean }) {
  const router = useRouter();

  async function toggleActive() {
    await fetch(`/api/links/${linkId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm("Bu linki silmek istediğinizden emin misiniz?")) return;
    await fetch(`/api/links/${linkId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <button onClick={toggleActive} className="text-xs text-gray-500 hover:text-brand-600">
        {isActive ? "Pasif Et" : "Aktif Et"}
      </button>
      <button onClick={handleDelete} className="text-xs text-red-500 hover:text-red-700">
        Sil
      </button>
    </div>
  );
}
