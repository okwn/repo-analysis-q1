const BENEFITS = [
  "Faster onboarding — clear docs and structure reduce ramp-up time",
  "Fewer surprises — catch structural issues before they become blockers",
  "Consistent quality — automated checks instead of manual audits",
  "Actionable output — findings with suggestions, not just scores",
];

export function BenefitsSection() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Why engineering teams benefit
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-slate-600">
          Repq1 turns repository health into a measurable, improvable metric.
        </p>
      </div>
      <ul className="mx-auto max-w-2xl space-y-4">
        {BENEFITS.map((b, i) => (
          <li
            key={i}
            className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3"
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-medium text-white">
              ✓
            </span>
            <span className="text-sm text-slate-700">{b}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
