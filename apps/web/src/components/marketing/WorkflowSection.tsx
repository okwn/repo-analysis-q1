const STEPS = [
  {
    step: 1,
    title: "Connect",
    description: "Link your GitHub org or repos via our GitHub App. Repositories sync automatically.",
  },
  {
    step: 2,
    title: "Analyze",
    description:
      "Run analysis on demand or on a schedule. Our engine inspects README, structure, and config.",
  },
  {
    step: 3,
    title: "Report",
    description:
      "Get a scorecard and actionable findings. Export reports or view trends over time.",
  },
];

export function WorkflowSection() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          How it works
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-slate-600">
          Simple workflow: connect, analyze, act on findings.
        </p>
      </div>
      <div className="grid gap-8 sm:grid-cols-3">
        {STEPS.map((s) => (
          <div key={s.step} className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-slate-900 bg-white text-sm font-semibold text-slate-900">
              {s.step}
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">{s.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{s.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
