/**
 * Shared DTOs used across API, worker, and web
 */

export interface RepositorySummary {
  id: string;
  owner: string;
  name: string;
  fullName: string;
  defaultBranch: string;
  url: string;
  description?: string;
  stars?: number;
  lastSyncedAt?: string;
  createdAt: string;
}

export interface AnalysisRun {
  id: string;
  repositoryId: string;
  status: "pending" | "running" | "completed" | "failed";
  startedAt: string;
  completedAt?: string;
  error?: string;
  scoreCard?: ScoreCard;
}

export interface ScoreCard {
  overall: number;
  readme: number;
  structure: number;
  issuePrHealth: number;
  technicalDebt: number;
  analyzedAt: string;
  findings: Finding[];
}

export interface Finding {
  id: string;
  category: "readme" | "structure" | "issues" | "technical_debt";
  severity: "info" | "warning" | "critical";
  title: string;
  description: string;
  suggestion?: string;
}

export interface ReadmeSectionCoverage {
  titlePresent: boolean;
  projectPurpose: boolean;
  installation: boolean;
  usageExamples: boolean;
  configuration: boolean;
  contribution: boolean;
  licenseMention: boolean;
  troubleshooting: boolean;
  badges: boolean;
  architecture: boolean;
}

export interface ReadmeFinding {
  id: string;
  severity: "info" | "warning" | "critical";
  title: string;
  description: string;
  recommendation?: string;
  evidence?: string;
}

export interface ReadmeAnalysisResult {
  overallScore: number;
  sectionCoverage: ReadmeSectionCoverage;
  clarityScore: number;
  onboardingScore: number;
  usageExampleScore: number;
  contributionGuidanceScore: number;
  maintenanceSignalsScore: number;
  missingSections: string[];
  findings: ReadmeFinding[];
  recommendations: string[];
  confidence: number;
}

export interface StructureFinding {
  id: string;
  severity: "info" | "warning" | "critical";
  title: string;
  description: string;
  recommendation?: string;
  evidence?: string;
}

export interface StructureAnalysisResult {
  structureScore: number;
  maintainabilityScore: number;
  organizationScore: number;
  testPresenceScore: number;
  configHygieneScore: number;
  technicalDebtScore: number;
  findings: StructureFinding[];
  recommendations: string[];
  detectedPatterns: string[];
  confidence: number;
}
