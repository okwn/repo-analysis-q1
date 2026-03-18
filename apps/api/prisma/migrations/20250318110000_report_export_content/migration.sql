-- AlterTable: Add ReportExport content, error, completedAt for inline export storage
ALTER TABLE "ReportExport" ADD COLUMN IF NOT EXISTS "content" TEXT;
ALTER TABLE "ReportExport" ADD COLUMN IF NOT EXISTS "error" TEXT;
ALTER TABLE "ReportExport" ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP(3);
