"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

interface Domain {
  id: string;
  domain: string;
}

export default function NewSitePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedDomainId = searchParams.get("domainId") || "";

  const [domains, setDomains] = useState<Domain[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/domains").then((r) => r.json()).then(setDomains);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);

    const res = await fetch("/api/sites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        domainId: form.get("domainId"),
        language: form.get("language"),
        targetUrl: form.get("targetUrl"),
        description: form.get("description"),
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Bir hata oluştu");
      setLoading(false);
    } else {
      router.push("/sites");
      router.refresh();
    }
  }

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Site Ekle</h1>
        <p className="text-gray-500 text-sm mt-1">PBN ağınıza yeni bir site ekleyin</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Site Adı <span className="text-red-500">*</span>
          </label>
          <input name="name" type="text" required className="input" placeholder="Blog Adı" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Domain <span className="text-red-500">*</span>
          </label>
          <select name="domainId" required defaultValue={preselectedDomainId} className="input">
            <option value="">Domain seçin...</option>
            {domains.map((d) => (
              <option key={d.id} value={d.id}>{d.domain}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Dil</label>
          <select name="language" className="input" defaultValue="tr">
            <option value="tr">Türkçe</option>
            <option value="en">İngilizce</option>
            <option value="de">Almanca</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Hedef URL (link verilecek site)</label>
          <input name="targetUrl" type="url" className="input" placeholder="https://my-main-site.com" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
          <textarea name="description" className="input resize-none" rows={2} />
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Kaydediliyor..." : "Kaydet"}
          </button>
          <Link href="/sites" className="btn-secondary">İptal</Link>
        </div>
      </form>
    </div>
  );
}
