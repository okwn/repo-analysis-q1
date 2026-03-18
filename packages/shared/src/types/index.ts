/**
 * Shared types for Repq1
 */

export interface RepositoryAnalysisRequest {
  owner: string;
  repo: string;
  branch?: string;
}

export interface AnalysisJobPayload {
  jobId: string;
  owner: string;
  repo: string;
  branch?: string;
  requestedAt: string;
}

export type AnalysisStatus = "pending" | "running" | "completed" | "failed";

export interface AnalysisResult {
  status: AnalysisStatus;
  jobId: string;
  repositoryId: string;
  error?: string;
}
