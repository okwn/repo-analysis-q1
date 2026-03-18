export interface ReportGenerateJobData {
  analysisRunId: string;
  exportId: string;
  format: "json" | "markdown";
}
