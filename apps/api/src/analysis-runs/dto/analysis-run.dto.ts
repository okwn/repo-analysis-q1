import { IsString, IsOptional } from "class-validator";

export class AnalysisRunResponseDto {
  id!: string;
  repositoryId!: string;
  status!: string;
  startedAt!: string;
  completedAt?: string;
  error?: string;
  scoreCard?: ScoreCardDto;
  trend?: { direction: "up" | "down" | "neutral"; delta: number };
  createdAt!: string;
  updatedAt!: string;
}

export class ScoreCardDto {
  overall!: number;
  readme!: number;
  structure!: number;
  issuePrHealth!: number;
  technicalDebt!: number;
  docsScore?: number;
  maintainabilityScore?: number;
  deliveryReadinessScore?: number;
  collaborationScore?: number;
  riskScore?: number;
  analyzedAt!: string;
}

export type ScoreCardResponseDto = ScoreCardDto;

export class FindingResponseDto {
  id!: string;
  category!: string;
  severity!: string;
  title!: string;
  description!: string;
  suggestion?: string;
  createdAt!: string;
}
