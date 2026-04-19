"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Site {
  id: string;
  name: string;
  domain: { domain: string };
}

export default function NewLinkPage() {
  const router = useRouter();
  const [sites, setSites] = useState<Site[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/sites").then((r) => r.json()).then(setSites);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(e.currentTarget);

    const res = await fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        siteId: form.get("siteId"),
        sourceUrl: form.get("sourceUrl"),
        targetUrl: form.get("targetUrl"),
        anchorText: form.get("anchorText"),
        notes: form.get("notes"),
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Bir hata oluştu");
      setLoading(false);
    } else {
      router.push("/links");
      router.refresh();
    }
  }

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Link Ekle</h1>
        <p className="text-gray-500 text-sm mt-1">Bir PBN sitesinden hedef URL'ye link kaydedin</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Site <span className="text-red-500">*</span>
          </label>
          <select name="siteId" required className="input">
            <option value="">Site seçin...</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.domain.domain})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Kaynak URL (PBN sayfası) <span className="text-red-500">*</span>
          </label>
          <input name="sourceUrl" type="url" required className="input" placeholder="https://pbn-site.com/article" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Hedef URL (link verilecek) <span className="text-red-500">*</span>
          </label>
          <input name="targetUrl" type="url" required className="input" placeholder="https://my-main-site.com/page" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Anchor Text <span className="text-red-500">*</span>
          </label>
          <input name="anchorText" type="text" required className="input" placeholder="tıklayın, buradan ulaşın..." />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notlar</label>
          <textarea name="notes" className="input resize-none" rows={2} />
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Kaydediliyor..." : "Kaydet"}
          </button>
          <Link href="/links" className="btn-secondary">İptal</Link>
        </div>
      </form>
    </div>
  );
}
