"use client";

import { useState, useEffect, useCallback } from "react";
import {
  createExport,
  listExports,
  getExportDownloadUrl,
  type ReportExport,
  type ExportFormat,
} from "@/lib/api";

interface Props {
  analysisRunId: string;
}

const FORMAT_LABELS: Record<ExportFormat, string> = {
  json: "JSON",
  markdown: "Markdown",
};

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-slate-100 text-slate-600",
  PROCESSING: "bg-sky-100 text-sky-700",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  FAILED: "bg-rose-100 text-rose-800",
};

function ExportStatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600";
  const label = status.charAt(0) + status.slice(1).toLowerCase();
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${style}`}
    >
      {label}
    </span>
  );
}

export function ExportReportActions({ analysisRunId }: Props) {
  const [exports, setExports] = useState<ReportExport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState<ExportFormat | null>(null);

  const fetchExports = useCallback(async () => {
    try {
      const list = await listExports(analysisRunId);
      setExports(list);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load exports");
    }
  }, [analysisRunId]);

  useEffect(() => {
    fetchExports();
  }, [fetchExports]);

  // Poll when there are pending/processing exports
  const hasInProgress = exports.some(
    (e) => e.status === "PENDING" || e.status === "PROCESSING"
  );
  useEffect(() => {
    if (!hasInProgress) return;
    const id = setInterval(fetchExports, 2000);
    return () => clearInterval(id);
  }, [hasInProgress, fetchExports]);

  const handleExport = async (format: ExportFormat) => {
    setCreating(format);
    setError(null);
    try {
      await createExport(analysisRunId, format);
      await fetchExports();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create export");
    } finally {
      setCreating(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-slate-700">Export report:</span>
        {(["json", "markdown"] as const).map((format) => (
          <button
            key={format}
            type="button"
            onClick={() => handleExport(format)}
            disabled={loading || creating !== null}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {creating === format ? "Creating…" : `Export as ${FORMAT_LABELS[format]}`}
          </button>
        ))}
      </div>
      {error && <p className="text-xs text-rose-600">{error}</p>}
      {exports.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
          <p className="mb-2 text-xs font-medium text-slate-600">Generated exports</p>
          <ul className="space-y-2">
            {exports.map((exp) => (
              <li
                key={exp.id}
                className="flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                <span className="text-slate-700">
                  {FORMAT_LABELS[exp.format as ExportFormat] ?? exp.format}
                </span>
                <div className="flex items-center gap-2">
                  <ExportStatusBadge status={exp.status} />
                  {exp.status === "COMPLETED" && (
                    <a
                      href={getExportDownloadUrl(exp.id)}
                      download
                      className="text-sky-600 hover:text-sky-800 hover:underline"
                    >
                      Download
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
