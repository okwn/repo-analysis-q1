/**
 * Score contracts for Repq1 analysis
 * These interfaces define the structure of analysis results
 */

export interface ReadmeQualityScore {
  score: number;
  maxScore: number;
  sections: {
    hasTitle: boolean;
    hasDescription: boolean;
    hasInstallation: boolean;
    hasUsage: boolean;
    hasContributing: boolean;
    hasLicense: boolean;
  };
  metrics: {
    length: number;
    hasBadges: boolean;
    hasTableOfContents: boolean;
  };
}

export interface StructureQualityScore {
  score: number;
  maxScore: number;
  hasSrcDir: boolean;
  hasConfigDir: boolean;
  hasTestsDir: boolean;
  hasDocsDir: boolean;
  hasReadme: boolean;
  hasLicense: boolean;
  hasGitignore: boolean;
  structureScore: number;
}

export interface IssuePrHealthScore {
  score: number;
  maxScore: number;
  openIssues: number;
  openPrs: number;
  avgResolutionTime?: number;
  staleIssues: number;
  stalePrs: number;
}

export interface TechnicalDebtScore {
  score: number;
  maxScore: number;
  signals: string[];
  severity: "low" | "medium" | "high";
}

export interface EngineeringHealthScore {
  overall: number;
  readme: ReadmeQualityScore;
  structure: StructureQualityScore;
  issuePrHealth: IssuePrHealthScore;
  technicalDebt: TechnicalDebtScore;
  analyzedAt: string;
  repositoryId: string;
}
