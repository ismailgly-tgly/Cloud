"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewDomainPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);

    const res = await fetch("/api/domains", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        domain: form.get("domain"),
        registrar: form.get("registrar"),
        expiresAt: form.get("expiresAt"),
        notes: form.get("notes"),
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Bir hata oluştu");
      setLoading(false);
    } else {
      router.push("/domains");
      router.refresh();
    }
  }

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Domain Ekle</h1>
        <p className="text-gray-500 text-sm mt-1">PBN ağınıza yeni bir domain ekleyin</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Domain <span className="text-red-500">*</span>
          </label>
          <input name="domain" type="text" required className="input" placeholder="example.com" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Registrar</label>
          <input name="registrar" type="text" className="input" placeholder="Namecheap, GoDaddy..." />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bitiş Tarihi</label>
          <input name="expiresAt" type="date" className="input" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notlar</label>
          <textarea name="notes" className="input resize-none" rows={3} placeholder="Opsiyonel notlar..." />
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Kaydediliyor..." : "Kaydet"}
          </button>
          <Link href="/domains" className="btn-secondary">İptal</Link>
        </div>
      </form>
    </div>
  );
}
