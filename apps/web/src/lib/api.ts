const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

function getApiBase(): string {
  if (typeof window !== "undefined") return ""; // Client: use proxy
  return BACKEND_URL;
}

function getApiPath(path: string): string {
  if (typeof window !== "undefined") return `/api${path}`;
  return path;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  if (typeof window !== "undefined") return {};
  try {
    const { cookies } = await import("next/headers");
    const userId = (await cookies()).get("repq1-user-id")?.value;
    return userId ? { "X-User-Id": userId } : {};
  } catch {
    return {};
  }
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface Repository {
  id: string;
  workspaceId?: string;
  owner: string;
  name: string;
  fullName: string;
  defaultBranch: string;
  url: string;
  description?: string;
  stars?: number;
  lastSyncedAt?: string;
  scheduleType?: string;
  nextRunAt?: string;
  lastRunAt?: string;
  createdAt: string;
}

export interface ScoreCard {
  overall: number;
  readme: number;
  structure: number;
  issuePrHealth: number;
  technicalDebt: number;
  docsScore?: number;
  maintainabilityScore?: number;
  deliveryReadinessScore?: number;
  collaborationScore?: number;
  riskScore?: number;
  analyzedAt: string;
}

export interface Finding {
  id: string;
  category: string;
  severity: string;
  title: string;
  description: string;
  suggestion?: string;
  createdAt: string;
}

export interface AnalysisRun {
  id: string;
  repositoryId: string;
  status: string;
  startedAt: string;
  completedAt?: string;
  error?: string;
  scoreCard?: ScoreCard;
  trend?: TrendInfo;
  createdAt: string;
  updatedAt: string;
}

export interface FullReport {
  id: string;
  repositoryId: string;
  repository?: {
    id: string;
    fullName: string;
    owner: string;
    name: string;
  };
  status: string;
  startedAt: string;
  completedAt?: string;
  error?: string;
  scoreCard?: ScoreCard;
  trend?: TrendInfo;
  findings: Finding[];
  createdAt: string;
  updatedAt: string;
}

export interface TriggerAnalysisResponse {
  jobId: string;
  analysisRunId: string;
  status: string;
}

export interface WorkspaceSummary {
  workspaceId: string;
  workspaceName: string;
  repositoryCount: number;
  averageHealthScore: number | null;
  highRiskRepositories: Array<{
    id: string;
    fullName: string;
    overall: number;
    riskScore?: number;
    criticalFindings: number;
  }>;
  staleRepositories: Array<{
    id: string;
    fullName: string;
    lastAnalyzedAt: string | null;
  }>;
  decliningRepositories: Array<{
    id: string;
    fullName: string;
    latestOverall: number;
    previousOverall: number;
    delta: number;
  }>;
}

export interface TrendInfo {
  direction: "up" | "down" | "neutral";
  delta: number;
}

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const base = getApiBase();
  const fullPath = getApiPath(path);
  const authHeaders = await getAuthHeaders();
  const res = await fetch(`${base}${fullPath}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders,
      ...options?.headers,
    },
  });
  const json = (await res.json()) as ApiResponse<T> | { success: false; message: string };
  if (!res.ok) {
    throw new Error("message" in json ? json.message : "Request failed");
  }
  if ("data" in json && json.success) {
    return json.data;
  }
  return json as unknown as T;
}

export async function getRepositories(): Promise<Repository[]> {
  return fetchApi<Repository[]>("/repositories");
}

export async function getRepository(id: string): Promise<Repository> {
  return fetchApi<Repository>(`/repositories/${id}`);
}

export async function getLatestAnalysis(
  repositoryId: string
): Promise<AnalysisRun | null> {
  return fetchApi<AnalysisRun | null>(`/repositories/${repositoryId}/latest-analysis`);
}

export async function getScorecard(
  repositoryId: string
): Promise<ScoreCard | null> {
  return fetchApi<ScoreCard | null>(`/repositories/${repositoryId}/scorecard`);
}

export async function getAnalysisRuns(
  repositoryId: string
): Promise<AnalysisRun[]> {
  return fetchApi<AnalysisRun[]>(`/repositories/${repositoryId}/analysis-runs`);
}

export async function getFullReport(runId: string): Promise<FullReport> {
  return fetchApi<FullReport>(`/analysis-runs/${runId}/full-report`);
}

export async function triggerAnalysis(
  repositoryId: string
): Promise<TriggerAnalysisResponse> {
  return fetchApi<TriggerAnalysisResponse>(`/repositories/${repositoryId}/analyze`, {
    method: "POST",
  });
}

export async function getWorkspaces(): Promise<
  Array<{ id: string; name: string; slug: string }>
> {
  return fetchApi("/workspaces");
}

export async function getWorkspaceSummary(
  workspaceId: string
): Promise<WorkspaceSummary> {
  return fetchApi<WorkspaceSummary>(`/workspaces/${workspaceId}/summary`);
}

export interface WorkspaceMember {
  id: string;
  userId: string;
  role: string;
  user: {
    id: string;
    email: string;
    name: string | null;
    avatarUrl: string | null;
  };
}

export async function getWorkspaceMembers(
  workspaceId: string
): Promise<WorkspaceMember[]> {
  return fetchApi<WorkspaceMember[]>(`/workspaces/${workspaceId}/members`);
}

export async function getMyWorkspaceRole(
  workspaceId: string
): Promise<{ role: string | null }> {
  return fetchApi<{ role: string | null }>(`/workspaces/${workspaceId}/me`);
}

export async function updateRepositorySchedule(
  repositoryId: string,
  scheduleType: "MANUAL" | "DAILY" | "WEEKLY"
): Promise<{ nextRunAt: string | null }> {
  const res = await fetchApi<{ nextRunAt: string | null }>(
    `/repositories/${repositoryId}/schedule`,
    {
      method: "PATCH",
      body: JSON.stringify({ scheduleType }),
    }
  );
  return res;
}

// ---------------------------------------------------------------------------
// Report exports
// ---------------------------------------------------------------------------

export type ExportFormat = "json" | "markdown";

export interface ReportExport {
  id: string;
  analysisRunId: string;
  format: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  url?: string;
  completedAt?: string;
  createdAt: string;
}

export async function createExport(
  analysisRunId: string,
  format: ExportFormat
): Promise<ReportExport> {
  return fetchApi<ReportExport>(`/analysis-runs/${analysisRunId}/export`, {
    method: "POST",
    body: JSON.stringify({ format }),
  });
}

export async function listExports(
  analysisRunId: string
): Promise<ReportExport[]> {
  return fetchApi<ReportExport[]>(`/analysis-runs/${analysisRunId}/exports`);
}

export async function getExport(exportId: string): Promise<ReportExport> {
  return fetchApi<ReportExport>(`/exports/${exportId}`);
}

export function getExportDownloadUrl(exportId: string): string {
  return `/api/exports/${exportId}/download`;
}
