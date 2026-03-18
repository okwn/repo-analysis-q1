import type { ScoreCard } from "@/lib/api";
import { ScoreBadge } from "@/components/ui/ScoreBadge";

interface ScoreBreakdownProps {
  scoreCard: ScoreCard;
}

const SCORE_LABELS: Record<string, string> = {
  overall: "Overall",
  readme: "README",
  structure: "Structure",
  technicalDebt: "Technical debt",
  docsScore: "Documentation",
  maintainabilityScore: "Maintainability",
  deliveryReadinessScore: "Delivery readiness",
  collaborationScore: "Collaboration",
  riskScore: "Risk",
};

const SCORE_ORDER = [
  "overall",
  "readme",
  "structure",
  "technicalDebt",
  "docsScore",
  "maintainabilityScore",
  "deliveryReadinessScore",
  "collaborationScore",
  "riskScore",
];

export function ScoreBreakdown({ scoreCard }: ScoreBreakdownProps) {
  const sc = scoreCard as unknown as Record<string, number | undefined>;
  const entries = SCORE_ORDER.filter((k) => k in scoreCard && sc[k] != null);

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-4 py-3">
        <h3 className="text-sm font-semibold text-slate-900">Score breakdown</h3>
      </div>
      <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 lg:grid-cols-4">
        {entries.map((key) => {
          const value = sc[key]!;
          const label = SCORE_LABELS[key] ?? key;
          const isRisk = key === "riskScore";
          return (
            <div key={key} className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-500">{label}</span>
              <ScoreBadge
                score={value}
                size="md"
                showLabel={!isRisk}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
