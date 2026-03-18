import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type {
  ReadmeAnalysisResult,
  StructureAnalysisResult,
  ScoreCard,
  Finding,
} from "@repq1/shared";

const ANALYZER_URL_KEY = "ANALYZER_URL";
const ANALYZER_API_KEY = "ANALYZER_API_KEY";

export interface ReadmeAnalysisInput {
  content: string;
  repositoryMetadata?: {
    owner?: string;
    name?: string;
    fullName?: string;
    defaultBranch?: string;
    description?: string;
  };
  fileList?: string[];
}

@Injectable()
export class AnalyzerService {
  constructor(private readonly config: ConfigService) {}

  private get baseUrl(): string {
    return this.config.getOrThrow<string>(ANALYZER_URL_KEY);
  }

  private get analyzerHeaders(): Record<string, string> {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    const apiKey = this.config.get<string>(ANALYZER_API_KEY);
    if (apiKey) headers["X-Analyzer-Api-Key"] = apiKey;
    return headers;
  }

  async analyzeReadme(input: ReadmeAnalysisInput | string): Promise<ReadmeAnalysisResult> {
    const body =
      typeof input === "string"
        ? { content: input }
        : {
            content: input.content,
            repositoryMetadata: input.repositoryMetadata,
            fileList: input.fileList,
          };
    const res = await fetch(`${this.baseUrl}/analyze/readme`, {
      method: "POST",
      headers: this.analyzerHeaders,
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw new Error(`Analyzer error: ${res.status} ${res.statusText}`);
    }
    return res.json() as Promise<ReadmeAnalysisResult>;
  }

  async analyzeStructure(input: {
    fileTree: string[];
    keyFilenames?: string[];
    configFilenames?: string[];
    repositoryMetadata?: {
      owner?: string;
      name?: string;
      fullName?: string;
      defaultBranch?: string;
    };
  }): Promise<StructureAnalysisResult> {
    const res = await fetch(`${this.baseUrl}/analyze/structure`, {
      method: "POST",
      headers: this.analyzerHeaders,
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      throw new Error(`Analyzer error: ${res.status} ${res.statusText}`);
    }
    return res.json() as Promise<StructureAnalysisResult>;
  }

  async analyzeScore(owner: string, repo: string, branch?: string): Promise<ScoreCard> {
    const res = await fetch(`${this.baseUrl}/analyze/score`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ owner, repo, branch }),
    });
    if (!res.ok) {
      throw new Error(`Analyzer error: ${res.status} ${res.statusText}`);
    }
    const data = (await res.json()) as {
      overall: number;
      readme: number;
      structure: number;
      issuePrHealth: number;
      technicalDebt: number;
      analyzedAt: string;
      findings: Finding[];
    };
    return {
      overall: data.overall,
      readme: data.readme,
      structure: data.structure,
      issuePrHealth: data.issuePrHealth,
      technicalDebt: data.technicalDebt,
      analyzedAt: data.analyzedAt,
      findings: data.findings as Finding[],
    };
  }

  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseUrl}/health`);
      return res.ok;
    } catch {
      return false;
    }
  }
}
