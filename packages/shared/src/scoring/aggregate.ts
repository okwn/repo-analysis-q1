/**
 * Deterministic score aggregation - pure functions for use in API and worker.
 */

import type {
  ReadmeAnalysisResult,
  StructureAnalysisResult,
} from "../dto";

export interface AggregatedScoreCard {
  overall: number;
  readme: number;
  structure: number;
  issuePrHealth: number;
  technicalDebt: number;
  docsScore: number;
  maintainabilityScore: number;
  deliveryReadinessScore: number;
  collaborationScore: number;
  riskScore: number;
}

export function aggregateScores(
  readme: ReadmeAnalysisResult | null,
  structure: StructureAnalysisResult | null,
): AggregatedScoreCard {
  const readmeScore = readme ? readme.overallScore : 0;
  const structureScore = structure ? structure.structureScore : 0;
  const techDebtScore = structure ? structure.technicalDebtScore : 50;
  const maintainabilityRaw = structure ? structure.maintainabilityScore : 50;

  const docsScore = computeDocsScore(readme);
  const maintainabilityScore = computeMaintainabilityScore(
    readme,
    structure,
    maintainabilityRaw,
  );
  const deliveryReadinessScore = computeDeliveryReadinessScore(
    structure,
    techDebtScore,
  );
  const collaborationScore = computeCollaborationScore(readme, structure);
  const riskScore = computeRiskScore(readme, structure, techDebtScore);

  const overall = Math.round(
    docsScore * 0.2 +
      maintainabilityScore * 0.25 +
      deliveryReadinessScore * 0.25 +
      collaborationScore * 0.2 +
      (100 - riskScore) * 0.1,
  );

  const issuePrHealth = computeIssuePrHealth(readme, structure);

  return {
    overall: clamp(overall),
    readme: clamp(readmeScore),
    structure: clamp(structureScore),
    issuePrHealth: clamp(issuePrHealth),
    technicalDebt: clamp(techDebtScore),
    docsScore: clamp(docsScore),
    maintainabilityScore: clamp(maintainabilityScore),
    deliveryReadinessScore: clamp(deliveryReadinessScore),
    collaborationScore: clamp(collaborationScore),
    riskScore: clamp(riskScore),
  };
}

function clamp(n: number): number {
  return Math.min(100, Math.max(0, Math.round(n)));
}

/**
 * Issue/PR health placeholder. Full implementation would require GitHub API
 * (open/closed issues, PR velocity, response times). Uses structure signals
 * as a proxy: contributing guide, issue templates, PR template presence.
 */
function computeIssuePrHealth(
  readme: ReadmeAnalysisResult | null,
  structure: StructureAnalysisResult | null,
): number {
  let score = 50;
  if (readme?.contributionGuidanceScore != null && readme.contributionGuidanceScore > 0) {
    score = Math.min(100, score + readme.contributionGuidanceScore * 0.3);
  }
  const hasContrib = structure?.detectedPatterns?.includes("has_contributing");
  if (hasContrib) score += 15;
  const hasIssueTemplate = structure?.detectedPatterns?.some(
    (p) => p.includes("issue") || p.includes("template"),
  );
  if (hasIssueTemplate) score += 10;
  return Math.min(100, Math.round(score));
}

function computeDocsScore(readme: ReadmeAnalysisResult | null): number {
  if (!readme) return 0;
  const { sectionCoverage, clarityScore, onboardingScore } = readme;
  const sectionWeight =
    [
      sectionCoverage.titlePresent,
      sectionCoverage.projectPurpose,
      sectionCoverage.installation,
      sectionCoverage.usageExamples,
      sectionCoverage.contribution,
      sectionCoverage.licenseMention,
    ].filter(Boolean).length / 6;
  return sectionWeight * 40 + (clarityScore / 100) * 30 + (onboardingScore / 100) * 30;
}

function computeMaintainabilityScore(
  readme: ReadmeAnalysisResult | null,
  structure: StructureAnalysisResult | null,
  structureMaintainability: number,
): number {
  let score = structureMaintainability;
  if (readme?.maintenanceSignalsScore != null) {
    score = (score + readme.maintenanceSignalsScore) / 2;
  }
  if (structure?.configHygieneScore != null) {
    score = (score + structure.configHygieneScore) / 2;
  }
  return score;
}

function computeDeliveryReadinessScore(
  structure: StructureAnalysisResult | null,
  techDebtScore: number,
): number {
  if (!structure) return techDebtScore;
  const hasTests = structure.testPresenceScore > 0;
  const hasConfig = structure.configHygieneScore > 50;
  let score = (structure.structureScore + techDebtScore) / 2;
  if (hasTests) score += 10;
  if (hasConfig) score += 5;
  return Math.min(100, score);
}

function computeCollaborationScore(
  readme: ReadmeAnalysisResult | null,
  structure: StructureAnalysisResult | null,
): number {
  let score = 50;
  if (readme?.contributionGuidanceScore != null) {
    score = (score + readme.contributionGuidanceScore) / 2;
  }
  if (structure?.maintainabilityScore != null) {
    score = (score + structure.maintainabilityScore) / 2;
  }
  const hasContrib = structure?.detectedPatterns?.includes("has_contributing");
  if (hasContrib) score += 15;
  return Math.min(100, score);
}

function computeRiskScore(
  readme: ReadmeAnalysisResult | null,
  structure: StructureAnalysisResult | null,
  techDebtScore: number,
): number {
  let risk = 100 - techDebtScore;
  const criticalFindings =
    (readme?.findings?.filter((f) => f.severity === "critical").length ?? 0) +
    (structure?.findings?.filter((f) => f.severity === "critical").length ?? 0);
  risk += criticalFindings * 15;
  if (structure?.testPresenceScore === 0) risk += 20;
  if (!readme || readme.overallScore < 30) risk += 10;
  return Math.min(100, risk);
}
