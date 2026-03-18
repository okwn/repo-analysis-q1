-- AlterEnum: Replace AnalysisStatus enum values
-- PostgreSQL requires creating new enum and migrating
CREATE TYPE "AnalysisStatus_new" AS ENUM ('QUEUED', 'SYNCING', 'ANALYZING', 'SCORING', 'COMPLETED', 'FAILED');

ALTER TABLE "AnalysisRun" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "AnalysisRun" ALTER COLUMN "status" TYPE "AnalysisStatus_new" USING (
  CASE "status"::text
    WHEN 'PENDING' THEN 'QUEUED'::"AnalysisStatus_new"
    WHEN 'RUNNING' THEN 'SYNCING'::"AnalysisStatus_new"
    ELSE "status"::text::"AnalysisStatus_new"
  END
);
ALTER TABLE "AnalysisRun" ALTER COLUMN "status" SET DEFAULT 'QUEUED'::"AnalysisStatus_new";

DROP TYPE "AnalysisStatus";
ALTER TYPE "AnalysisStatus_new" RENAME TO "AnalysisStatus";

-- AlterTable: Add new ScoreCard columns
ALTER TABLE "ScoreCard" ADD COLUMN IF NOT EXISTS "docsScore" INTEGER;
ALTER TABLE "ScoreCard" ADD COLUMN IF NOT EXISTS "maintainabilityScore" INTEGER;
ALTER TABLE "ScoreCard" ADD COLUMN IF NOT EXISTS "deliveryReadinessScore" INTEGER;
ALTER TABLE "ScoreCard" ADD COLUMN IF NOT EXISTS "collaborationScore" INTEGER;
ALTER TABLE "ScoreCard" ADD COLUMN IF NOT EXISTS "riskScore" INTEGER;

-- AlterTable: Add JobExecution columns
ALTER TABLE "JobExecution" ADD COLUMN IF NOT EXISTS "attemptCount" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "JobExecution" ADD COLUMN IF NOT EXISTS "metadata" JSONB;
