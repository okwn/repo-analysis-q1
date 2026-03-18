import { Test, TestingModule } from "@nestjs/testing";
import { ReportExportStatus } from "@prisma/client";
import { ExportsService } from "./exports.service";
import { PrismaService } from "../prisma/prisma.service";
import { QueueService } from "../queue/queue.service";
import { ReportBuilderService } from "../report/report-builder.service";
import { ReportExportService } from "../report/report-export.service";

const mockRun = {
  id: "run-1",
  repositoryId: "repo-1",
  status: "COMPLETED",
  scoreCard: { id: "sc1", overall: 80, analyzedAt: new Date() },
  findings: [],
  repository: { fullName: "owner/repo" },
};

describe("ExportsService", () => {
  let service: ExportsService;
  let reportExport: ReportExportService;

  beforeEach(async () => {
    const reportExportMock = {
      toJson: jest.fn().mockReturnValue("{}"),
      toMarkdown: jest.fn().mockReturnValue("# Report"),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ExportsService,
        {
          provide: PrismaService,
          useValue: {
            reportExport: {
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
            },
          },
        },
        { provide: QueueService, useValue: { addReportGenerate: jest.fn() } },
        {
          provide: ReportBuilderService,
          useValue: { buildReportData: jest.fn().mockReturnValue({}) },
        },
        { provide: ReportExportService, useValue: reportExportMock },
      ],
    }).compile();

    service = module.get<ExportsService>(ExportsService);
    reportExport = module.get<ReportExportService>(ReportExportService);
  });

  describe("processExport", () => {
    it("throws when format is pdf (legacy)", async () => {
      const prisma = (
        service as unknown as {
          prisma: { reportExport: { findUnique: jest.Mock; update: jest.Mock } };
        }
      ).prisma;
      prisma.reportExport.findUnique.mockResolvedValue({
        id: "exp-1",
        format: "pdf",
        status: ReportExportStatus.PENDING,
        analysisRun: mockRun,
      });
      prisma.reportExport.update.mockResolvedValue({});

      await expect(service.processExport("exp-1")).rejects.toThrow("PDF export is not implemented");
    });

    it("generates json content for json format", async () => {
      const prisma = (
        service as unknown as {
          prisma: { reportExport: { findUnique: jest.Mock; update: jest.Mock } };
        }
      ).prisma;
      prisma.reportExport.findUnique.mockResolvedValue({
        id: "exp-1",
        format: "json",
        status: ReportExportStatus.PENDING,
        analysisRun: mockRun,
      });
      prisma.reportExport.update.mockResolvedValue({});

      await service.processExport("exp-1");

      expect(reportExport.toJson).toHaveBeenCalled();
    });
  });
});
