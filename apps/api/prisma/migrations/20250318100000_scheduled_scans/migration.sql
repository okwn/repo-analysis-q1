-- CreateEnum
CREATE TYPE "ScheduleType" AS ENUM ('MANUAL', 'DAILY', 'WEEKLY');

-- AlterTable
ALTER TABLE "Repository" ADD COLUMN IF NOT EXISTS "scheduleType" "ScheduleType" NOT NULL DEFAULT 'MANUAL';
ALTER TABLE "Repository" ADD COLUMN IF NOT EXISTS "nextRunAt" TIMESTAMP(3);
ALTER TABLE "Repository" ADD COLUMN IF NOT EXISTS "lastRunAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Repository_nextRunAt_idx" ON "Repository"("nextRunAt");
CREATE INDEX IF NOT EXISTS "Repository_scheduleType_idx" ON "Repository"("scheduleType");
