interface ChartPlaceholderProps {
  title: string;
  description?: string;
}

export function ChartPlaceholder({ title, description }: ChartPlaceholderProps) {
  return (
    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/50 p-8">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {description && (
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      )}
      <div className="mt-4 flex h-32 items-center justify-center rounded border border-slate-200 bg-white">
        <span className="text-xs text-slate-400">Coming soon</span>
      </div>
    </div>
  );
}
