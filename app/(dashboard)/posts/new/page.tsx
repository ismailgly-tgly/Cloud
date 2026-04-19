"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Site {
  id: string;
  name: string;
  domain: { domain: string };
}

export default function NewPostPage() {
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

    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.get("title"),
        content: form.get("content"),
        excerpt: form.get("excerpt"),
        siteId: form.get("siteId"),
        status: form.get("status"),
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Bir hata oluştu");
      setLoading(false);
    } else {
      router.push("/posts");
      router.refresh();
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">İçerik Ekle</h1>
        <p className="text-gray-500 text-sm mt-1">Seçilen siteye yeni bir içerik ekleyin</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="card p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Başlık <span className="text-red-500">*</span>
            </label>
            <input name="title" type="text" required className="input" placeholder="İçerik başlığı" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kısa Açıklama (Excerpt)</label>
            <textarea name="excerpt" className="input resize-none" rows={2} placeholder="İçeriğin kısa özeti..." />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              İçerik <span className="text-red-500">*</span>
            </label>
            <textarea
              name="content"
              required
              className="input resize-y font-mono text-sm"
              rows={16}
              placeholder="İçerik metnini buraya yazın. HTML kullanabilirsiniz."
            />
          </div>
        </div>

        <div className="card p-6 space-y-4">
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Durum</label>
            <select name="status" className="input" defaultValue="DRAFT">
              <option value="DRAFT">Taslak</option>
              <option value="PUBLISHED">Yayınla</option>
            </select>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
        )}

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Kaydediliyor..." : "Kaydet"}
          </button>
          <Link href="/posts" className="btn-secondary">İptal</Link>
        </div>
      </form>
    </div>
  );
}
