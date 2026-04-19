import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function SettingsPage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { id: session!.user!.id! },
    select: { email: true, name: true, createdAt: true },
  });

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Ayarlar</h1>
        <p className="text-gray-500 text-sm mt-1">Hesap bilgileriniz</p>
      </div>

      <div className="card p-6 space-y-4">
        <h2 className="text-base font-semibold text-gray-900">Hesap Bilgileri</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-500">Email</span>
            <span className="font-medium text-gray-900">{user?.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-500">Ad</span>
            <span className="font-medium text-gray-900">{user?.name || "—"}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-500">Kayıt Tarihi</span>
            <span className="font-medium text-gray-900">
              {user?.createdAt ? formatDate(user.createdAt) : "—"}
            </span>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-2">Veritabanı</h2>
        <p className="text-sm text-gray-500 mb-4">
          Prisma Studio ile veritabanınızı görsel olarak yönetebilirsiniz.
        </p>
        <code className="block bg-gray-50 border border-gray-200 rounded px-3 py-2 text-xs font-mono text-gray-700">
          npm run db:studio
        </code>
      </div>
    </div>
  );
}
