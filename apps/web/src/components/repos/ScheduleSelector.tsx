"use client";

import { useState } from "react";
import { updateRepositorySchedule } from "@/lib/api";

interface ScheduleSelectorProps {
  repositoryId: string;
  currentSchedule?: string;
  nextRunAt?: string | null;
}

export function ScheduleSelector({
  repositoryId,
  currentSchedule = "MANUAL",
  nextRunAt,
}: ScheduleSelectorProps) {
  const [schedule, setSchedule] = useState(currentSchedule);
  const [nextRun, setNextRun] = useState(nextRunAt);
  const [loading, setLoading] = useState(false);

  const handleChange = async (value: "MANUAL" | "DAILY" | "WEEKLY") => {
    setLoading(true);
    try {
      const res = await updateRepositorySchedule(repositoryId, value);
      setSchedule(value);
      setNextRun(res.nextRunAt);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-medium text-slate-500">Scan schedule</label>
      <div className="flex gap-2">
        {(["MANUAL", "DAILY", "WEEKLY"] as const).map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => handleChange(opt)}
            disabled={loading}
            className={`rounded px-3 py-1.5 text-sm font-medium ${
              schedule === opt
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            } disabled:opacity-50`}
          >
            {opt === "MANUAL" ? "Manual" : opt === "DAILY" ? "Daily" : "Weekly"}
          </button>
        ))}
      </div>
      {nextRun && schedule !== "MANUAL" && (
        <p className="text-xs text-slate-500">
          Next run: {new Date(nextRun).toLocaleString()}
        </p>
      )}
    </div>
  );
}
