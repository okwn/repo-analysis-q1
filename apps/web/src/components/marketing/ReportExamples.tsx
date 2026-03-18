import { ScoreBadge } from "@/components/ui/ScoreBadge";

/** Mock score breakdown for landing page */
const MOCK_SCORES = [
  { label: "Overall", value: 78 },
  { label: "README", value: 85 },
  { label: "Structure", value: 72 },
  { label: "Technical debt", value: 70 },
  { label: "Delivery readiness", value: 82 },
];

const MOCK_FINDINGS = [
  {
    title: "Missing contributing guidelines",
    category: "readme",
    severity: "warning",
  },
  {
    title: "No CI workflow detected",
    category: "structure",
    severity: "critical",
  },
  {
    title: "README lacks installation section",
    category: "readme",
    severity: "info",
  },
];

export function ReportExamples() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Report examples
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-slate-600">
          Scorecards and findings you get from each analysis run.
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Score breakdown
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3">
            {MOCK_SCORES.map((s) => (
              <div key={s.label} className="flex flex-col gap-1">
                <span className="text-xs font-medium text-slate-500">
                  {s.label}
                </span>
                <ScoreBadge score={s.value} size="md" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Sample findings
            </h3>
          </div>
          <ul className="divide-y divide-slate-100">
            {MOCK_FINDINGS.map((f, i) => (
              <li key={i} className="px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-slate-900">{f.title}</p>
                  <span
                    className={`inline-flex rounded border px-2 py-0.5 text-xs font-medium capitalize ${
                      f.severity === "critical"
                        ? "bg-rose-100 text-rose-800 border-rose-200"
                        : f.severity === "warning"
                          ? "bg-amber-100 text-amber-800 border-amber-200"
                          : "bg-sky-100 text-sky-800 border-sky-200"
                    }`}
                  >
                    {f.severity}
                  </span>
                </div>
                <span className="mt-1 block text-xs text-slate-500">
                  {f.category}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
