import { FeatureCard } from "./FeatureCard";

const FEATURES = [
  {
    title: "README quality",
    description:
      "Completeness, clarity, and structure. Identifies missing sections, outdated content, and unclear documentation.",
  },
  {
    title: "Project structure",
    description:
      "Organization and conventions. Flags inconsistent layouts, missing configs, and structural anti-patterns.",
  },
  {
    title: "Technical debt signals",
    description:
      "Maintainability indicators from code layout, tooling, and dependency patterns.",
  },
  {
    title: "Delivery readiness",
    description:
      "Tests, CI, linting, and deployment config. Surfaces gaps before production.",
  },
];

export function FeatureGrid() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          What we analyze
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-slate-600">
          Four key dimensions that drive repository health and onboarding.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <FeatureCard key={f.title} title={f.title} description={f.description} />
        ))}
      </div>
    </div>
  );
}
