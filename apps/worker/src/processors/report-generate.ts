import type { ReportGenerateJobData } from "../types";

const API_URL = process.env.API_URL ?? "http://localhost:3001";
const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY;

export async function processReportGenerate(
  data: ReportGenerateJobData
): Promise<{ status: string; exportId: string }> {
  const { exportId } = data;

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (INTERNAL_API_KEY) {
    headers["X-Internal-Api-Key"] = INTERNAL_API_KEY;
  }

  const res = await fetch(`${API_URL}/exports/${exportId}/process`, {
    method: "POST",
    headers,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Export process failed: ${res.status} ${text}`);
  }

  return { status: "completed", exportId };
}
