/**
 * Report data model - reusable for JSON, Markdown, PDF, and future Slack/email.
 */

export interface ReportData {
  summary: ReportSummary;
  scoreBreakdown: ReportScoreBreakdown;
  findings: ReportFinding[];
  recommendations: string[];
  confidence: number;
  metadata: ReportMetadata;
}

export interface ReportSummary {
  repositoryName: string;
  overallScore: number;
  status: string;
  analyzedAt: string;
  findingCount: number;
  criticalCount: number;
  warningCount: number;
}

export interface ReportScoreBreakdown {
  overall: number;
  readme: number;
  structure: number;
  technicalDebt: number;
  docsScore?: number;
  maintainabilityScore?: number;
  deliveryReadinessScore?: number;
  collaborationScore?: number;
  riskScore?: number;
}

export interface ReportFinding {
  id: string;
  category: string;
  severity: string;
  title: string;
  description: string;
  suggestion?: string;
}

export interface ReportMetadata {
  analysisRunId: string;
  generatedAt: string;
  format: string;
}
