import {
  Controller,
  Get,
  Param,
  Post,
  Res,
  UseGuards,
} from "@nestjs/common";
import { Response } from "express";
import { ExportsService } from "./exports.service";
import { AuthGuard } from "../auth/guards/auth.guard";
import { ExportAccessGuard } from "../auth/guards/export-access.guard";
import { InternalApiKeyGuard } from "../auth/guards/internal-api-key.guard";

@Controller("exports")
export class ExportsController {
  constructor(private readonly exports: ExportsService) {}

  /**
   * Internal endpoint for worker. Requires X-Internal-Api-Key or Bearer token
   * matching INTERNAL_API_KEY. Set INTERNAL_API_KEY in api and worker env.
   */
  @Post(":id/process")
  @UseGuards(InternalApiKeyGuard)
  async processExport(@Param("id") id: string) {
    await this.exports.processExport(id);
    return { status: "ok", exportId: id };
  }

  @Get(":id")
  @UseGuards(AuthGuard, ExportAccessGuard)
  async getExport(@Param("id") id: string) {
    return this.exports.findExportById(id);
  }

  @Get(":id/download")
  @UseGuards(AuthGuard, ExportAccessGuard)
  async downloadExport(
    @Param("id") id: string,
    @Res() res: Response,
  ) {
    const { content, contentType } =
      await this.exports.getExportContent(id);

    const exportRecord = await this.exports.findExportById(id);
    const ext =
      exportRecord.format === "json"
        ? "json"
        : exportRecord.format === "markdown"
          ? "md"
          : "pdf";
    const filename = `report-${exportRecord.analysisRunId}.${ext}`;

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(content);
  }
}
