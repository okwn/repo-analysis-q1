const AUDIENCES = [
  {
    title: "Engineering leads",
    description:
      "Track repo health across teams. Spot documentation gaps and structural issues before they compound.",
  },
  {
    title: "Platform teams",
    description:
      "Standardize quality across internal tools and services. Enforce conventions without manual review.",
  },
  {
    title: "Open source maintainers",
    description:
      "Improve onboarding and contributor experience. Keep README and structure in good shape.",
  },
];

export function AudienceSection() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Who it&apos;s for
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-slate-600">
          Teams that care about repository quality and developer experience.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-3">
        {AUDIENCES.map((a) => (
          <div
            key={a.title}
            className="rounded-lg border border-slate-200 bg-white p-6"
          >
            <h3 className="font-semibold text-slate-900">{a.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{a.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
