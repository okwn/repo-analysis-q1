import { Injectable } from "@nestjs/common";
import { aggregateScores, type AggregatedScoreCard } from "@repq1/shared";
import type {
  ReadmeAnalysisResult,
  StructureAnalysisResult,
} from "@repq1/shared";

/**
 * Deterministic aggregation of README + structure + technical debt
 * into composite scores. Delegates to shared aggregateScores.
 */
@Injectable()
export class ScoringService {
  aggregate(
    readme: ReadmeAnalysisResult | null,
    structure: StructureAnalysisResult | null,
  ): AggregatedScoreCard {
    return aggregateScores(readme, structure);
  }
}
