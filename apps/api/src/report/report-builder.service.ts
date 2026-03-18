import { Injectable } from "@nestjs/common";
import type { ReportData } from "./report.model";

/**
 * Builds report data from analysis run. Reusable for JSON, Markdown, PDF, Slack, email.
 */
@Injectable()
export class ReportBuilderService {
  buildReportData(params: {
    analysisRunId: string;
    repositoryName: string;
    status: string;
    analyzedAt: Date;
    scoreCard: {
      overall: number;
      readme: number;
      structure: number;
      technicalDebt: number;
      docsScore?: number | null;
      maintainabilityScore?: number | null;
      deliveryReadinessScore?: number | null;
      collaborationScore?: number | null;
      riskScore?: number | null;
    };
    findings: Array<{
      id: string;
      category: string;
      severity: string;
      title: string;
      description: string;
      suggestion: string | null;
    }>;
    recommendations?: string[];
    confidence?: number;
  }): ReportData {
    const criticalCount = params.findings.filter(
      (f) => f.severity.toUpperCase() === "CRITICAL"
    ).length;
    const warningCount = params.findings.filter(
      (f) => f.severity.toUpperCase() === "WARNING"
    ).length;

    const recommendations =
      params.recommendations ??
      this.deriveRecommendations(params.scoreCard, params.findings);

    return {
      summary: {
        repositoryName: params.repositoryName,
        overallScore: params.scoreCard.overall,
        status: params.status,
        analyzedAt: params.analyzedAt.toISOString(),
        findingCount: params.findings.length,
        criticalCount,
        warningCount,
      },
      scoreBreakdown: {
        overall: params.scoreCard.overall,
        readme: params.scoreCard.readme,
        structure: params.scoreCard.structure,
        technicalDebt: params.scoreCard.technicalDebt,
        docsScore: params.scoreCard.docsScore ?? undefined,
        maintainabilityScore: params.scoreCard.maintainabilityScore ?? undefined,
        deliveryReadinessScore:
          params.scoreCard.deliveryReadinessScore ?? undefined,
        collaborationScore: params.scoreCard.collaborationScore ?? undefined,
        riskScore: params.scoreCard.riskScore ?? undefined,
      },
      findings: params.findings.map((f) => ({
        id: f.id,
        category: f.category,
        severity: f.severity,
        title: f.title,
        description: f.description,
        suggestion: f.suggestion ?? undefined,
      })),
      recommendations,
      confidence: params.confidence ?? 0.9,
      metadata: {
        analysisRunId: params.analysisRunId,
        generatedAt: new Date().toISOString(),
        format: "report",
      },
    };
  }

  private deriveRecommendations(
    scoreCard: {
      overall: number;
      readme: number;
      structure: number;
      technicalDebt: number;
      docsScore?: number | null;
      maintainabilityScore?: number | null;
      riskScore?: number | null;
    },
    findings: Array<{ severity: string; suggestion?: string | null }>
  ): string[] {
    const recs: string[] = [];
    if (scoreCard.overall < 60) {
      recs.push("Overall score is below 60. Address critical findings first.");
    }
    if (scoreCard.readme < 50) {
      recs.push("Improve README documentation with installation and usage sections.");
    }
    if (scoreCard.structure < 50) {
      recs.push("Organize repository with src/, tests/, and docs/ directories.");
    }
    if (scoreCard.technicalDebt < 50) {
      recs.push("Reduce technical debt by adding tests, CI, and contributor guidance.");
    }
    const critical = findings.filter((f) => f.severity === "CRITICAL");
    if (critical.length > 0) {
      recs.push(`Address ${critical.length} critical finding(s).`);
    }
    if (recs.length === 0) {
      recs.push("Keep maintaining documentation and test coverage.");
    }
    return recs;
  }
}
