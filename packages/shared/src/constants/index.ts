/**
 * Shared constants for Repq1
 */

export const SCORE_WEIGHTS = {
  README: 0.2,
  STRUCTURE: 0.2,
  ISSUE_PR_HEALTH: 0.25,
  TECHNICAL_DEBT: 0.35,
} as const;

export const MAX_SCORE = 100;

export const QUEUE_NAMES = {
  ANALYSIS: "repq1:analysis",
} as const;

export const JOB_NAMES = {
  INSTALLATION_SYNC: "installation.sync",
  REPO_SYNC: "repo.sync",
  REPO_ANALYZE: "repo.analyze",
  REPORT_GENERATE: "report.generate",
} as const;
