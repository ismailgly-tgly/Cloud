interface StatCardProps {
  title: string;
  value: number;
  icon: string;
  description?: string;
  colorClass?: string;
}

export default function StatCard({
  title,
  value,
  icon,
  description,
  colorClass = "text-brand-600",
}: StatCardProps) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className={`text-3xl font-bold mt-1 ${colorClass}`}>{value}</p>
          {description && (
            <p className="text-xs text-gray-400 mt-1">{description}</p>
          )}
        </div>
        <span className="text-4xl opacity-80">{icon}</span>
      </div>
    </div>
  );
}
