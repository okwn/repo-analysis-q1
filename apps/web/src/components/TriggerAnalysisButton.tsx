"use client";

import { useState } from "react";
import { triggerAnalysis } from "@/lib/api";

interface Props {
  repositoryId: string;
}

export function TriggerAnalysisButton({ repositoryId }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setLoading(true);
    setError(null);
    try {
      await triggerAnalysis(repositoryId);
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to trigger analysis");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {loading ? "Queuing..." : "Run analysis"}
      </button>
      {error && (
        <p className="text-xs text-rose-600">{error}</p>
      )}
    </div>
  );
}
