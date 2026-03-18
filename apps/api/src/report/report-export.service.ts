import { Injectable } from "@nestjs/common";
import { ReportBuilderService } from "./report-builder.service";
import type { ReportData } from "./report.model";

@Injectable()
export class ReportExportService {
  constructor(private readonly builder: ReportBuilderService) {}

  toJson(data: ReportData): string {
    return JSON.stringify(data, null, 2);
  }

  toMarkdown(data: ReportData): string {
    const sections: string[] = [];

    sections.push(`# Repository Analysis Report`);
    sections.push("");
    sections.push(`**${data.summary.repositoryName}**`);
    sections.push("");
    sections.push(`- Overall score: **${data.summary.overallScore}/100**`);
    sections.push(`- Status: ${data.summary.status}`);
    sections.push(`- Analyzed: ${data.summary.analyzedAt}`);
    sections.push(`- Findings: ${data.summary.findingCount} (${data.summary.criticalCount} critical, ${data.summary.warningCount} warning)`);
    sections.push("");

    sections.push("## Score Breakdown");
    sections.push("");
    sections.push("| Dimension | Score |");
    sections.push("|----------|-------|");
    sections.push(`| Overall | ${data.scoreBreakdown.overall} |`);
    sections.push(`| README | ${data.scoreBreakdown.readme} |`);
    sections.push(`| Structure | ${data.scoreBreakdown.structure} |`);
    sections.push(`| Technical debt | ${data.scoreBreakdown.technicalDebt} |`);
    if (data.scoreBreakdown.docsScore != null) {
      sections.push(`| Documentation | ${data.scoreBreakdown.docsScore} |`);
    }
    if (data.scoreBreakdown.maintainabilityScore != null) {
      sections.push(`| Maintainability | ${data.scoreBreakdown.maintainabilityScore} |`);
    }
    if (data.scoreBreakdown.riskScore != null) {
      sections.push(`| Risk | ${data.scoreBreakdown.riskScore} |`);
    }
    sections.push("");

    if (data.findings.length > 0) {
      sections.push("## Key Findings");
      sections.push("");
      for (const f of data.findings) {
        const severityBadge =
          f.severity === "CRITICAL"
            ? "🔴"
            : f.severity === "WARNING"
              ? "🟡"
              : "🔵";
        sections.push(`### ${severityBadge} ${f.title}`);
        sections.push("");
        sections.push(f.description);
        if (f.suggestion) {
          sections.push("");
          sections.push(`**Suggestion:** ${f.suggestion}`);
        }
        sections.push("");
      }
    }

    sections.push("## Recommendations");
    sections.push("");
    for (const r of data.recommendations) {
      sections.push(`- ${r}`);
    }
    sections.push("");

    sections.push("---");
    sections.push(`*Report generated at ${data.metadata.generatedAt}*`);
    sections.push("");

    return sections.join("\n");
  }

  /**
   * PDF placeholder - returns simple HTML that could be converted to PDF.
   * Future: use puppeteer, jsPDF, or external service.
   */
  toPdfPlaceholder(data: ReportData): string {
    return this.toMarkdown(data);
  }
}
