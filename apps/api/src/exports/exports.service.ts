import { Injectable, NotFoundException } from "@nestjs/common";
import { ReportExportStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { QueueService } from "../queue/queue.service";
import { ReportBuilderService } from "../report/report-builder.service";
import { ReportExportService } from "../report/report-export.service";

export type ExportFormat = "json" | "markdown";

@Injectable()
export class ExportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queue: QueueService,
    private readonly reportBuilder: ReportBuilderService,
    private readonly reportExport: ReportExportService,
  ) {}

  async createExport(analysisRunId: string, format: ExportFormat) {
    const run = await this.prisma.analysisRun.findUnique({
      where: { id: analysisRunId },
      include: {
        scoreCard: true,
        findings: true,
        repository: true,
      },
    });

    if (!run) {
      throw new NotFoundException(`Analysis run ${analysisRunId} not found`);
    }

    if (run.status !== "COMPLETED") {
      throw new Error("Analysis run must be completed before exporting");
    }

    const exportRecord = await this.prisma.reportExport.create({
      data: {
        analysisRunId,
        status: ReportExportStatus.PENDING,
        format,
      },
    });

    await this.queue.addReportGenerate({
      analysisRunId,
      exportId: exportRecord.id,
      format,
    });

    return {
      id: exportRecord.id,
      analysisRunId,
      format,
      status: "PENDING",
      createdAt: exportRecord.createdAt.toISOString(),
    };
  }

  async findExportsByAnalysisRunId(analysisRunId: string) {
    const exports = await this.prisma.reportExport.findMany({
      where: { analysisRunId },
      orderBy: { createdAt: "desc" },
    });

    return exports.map((e) => ({
      id: e.id,
      analysisRunId: e.analysisRunId,
      format: e.format,
      status: e.status,
      url: e.url,
      completedAt: e.completedAt?.toISOString(),
      createdAt: e.createdAt.toISOString(),
    }));
  }

  async findExportById(id: string) {
    const exp = await this.prisma.reportExport.findUnique({
      where: { id },
      include: { analysisRun: { include: { repository: true } } },
    });

    if (!exp) {
      throw new NotFoundException(`Export ${id} not found`);
    }

    return {
      id: exp.id,
      analysisRunId: exp.analysisRunId,
      format: exp.format,
      status: exp.status,
      url: exp.url,
      content: exp.content,
      error: exp.error,
      completedAt: exp.completedAt?.toISOString(),
      createdAt: exp.createdAt.toISOString(),
    };
  }

  /**
   * Get downloadable content for export. Used by worker and API.
   */
  async getExportContent(id: string): Promise<{ content: string; contentType: string }> {
    const exp = await this.prisma.reportExport.findUnique({
      where: { id },
      include: {
        analysisRun: {
          include: { scoreCard: true, findings: true, repository: true },
        },
      },
    });

    if (!exp || exp.status !== ReportExportStatus.COMPLETED) {
      throw new NotFoundException(`Export ${id} not found or not ready`);
    }

    if (exp.content) {
      const contentType =
        exp.format === "json"
          ? "application/json"
          : exp.format === "markdown"
            ? "text/markdown"
            : "application/octet-stream";
      return { content: exp.content, contentType };
    }

    if (exp.url) {
      throw new Error("URL-based export not yet implemented");
    }

    throw new NotFoundException("Export content not available");
  }

  /**
   * Process export (called by worker). Generates content and updates DB.
   */
  async processExport(exportId: string): Promise<void> {
    const exp = await this.prisma.reportExport.findUnique({
      where: { id: exportId },
      include: {
        analysisRun: {
          include: { scoreCard: true, findings: true, repository: true },
        },
      },
    });

    if (!exp) {
      throw new Error(`Export ${exportId} not found`);
    }

    await this.prisma.reportExport.update({
      where: { id: exportId },
      data: { status: ReportExportStatus.PROCESSING },
    });

    try {
      const run = exp.analysisRun;
      if (!run.scoreCard || !run.repository) {
        throw new Error("Analysis run missing scoreCard or repository");
      }

      const reportData = this.reportBuilder.buildReportData({
        analysisRunId: run.id,
        repositoryName: run.repository.fullName,
        status: run.status,
        analyzedAt: run.scoreCard.analyzedAt,
        scoreCard: run.scoreCard,
        findings: run.findings,
      });

      let content: string;
      if (exp.format === "json") {
        content = this.reportExport.toJson(reportData);
      } else if (exp.format === "markdown") {
        content = this.reportExport.toMarkdown(reportData);
      } else {
        throw new Error("PDF export is not implemented. Use json or markdown.");
      }

      await this.prisma.reportExport.update({
        where: { id: exportId },
        data: {
          status: ReportExportStatus.COMPLETED,
          content,
          completedAt: new Date(),
          error: null,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      await this.prisma.reportExport.update({
        where: { id: exportId },
        data: {
          status: ReportExportStatus.FAILED,
          error: message,
          completedAt: new Date(),
        },
      });
      throw err;
    }
  }
}
