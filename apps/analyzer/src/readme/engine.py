"""
README scoring engine - orchestrates analysis.

Keeps scoring logic separate from API routes. Easily extensible for AI-assisted scoring.
"""

from src.readme.models import ReadmeAnalysisRequest, ReadmeAnalysisResult, SectionCoverage
from src.readme.scoring import (
    _compute_confidence,
    _compute_overall,
    _extract_context,
    _missing_sections,
    _score_clarity,
    _score_contribution_guidance,
    _score_maintenance_signals,
    _score_onboarding,
    _score_section_coverage,
    _score_usage_examples,
)
from src.readme.findings import generate_findings, generate_recommendations


class ReadmeScoringEngine:
    """
    Rule-based README quality scoring engine.

    Deterministic, transparent, no LLM dependency.
    """

    def analyze(self, request: ReadmeAnalysisRequest) -> ReadmeAnalysisResult:
        """Run full README analysis."""
        content = request.content or ""
        ctx = _extract_context(content)

        section_coverage = _score_section_coverage(ctx)
        clarity_score = _score_clarity(ctx)
        onboarding_score = _score_onboarding(section_coverage, ctx)
        usage_score = _score_usage_examples(section_coverage, ctx)
        contribution_score = _score_contribution_guidance(section_coverage)
        maintenance_score = _score_maintenance_signals(section_coverage, ctx)

        missing = _missing_sections(section_coverage)
        overall = _compute_overall(
            section_coverage,
            clarity_score,
            onboarding_score,
            usage_score,
            contribution_score,
            maintenance_score,
        )

        findings = generate_findings(
            section_coverage,
            missing,
            clarity_score,
            onboarding_score,
        )
        recommendations = generate_recommendations(missing, overall)
        confidence = _compute_confidence(ctx)

        return ReadmeAnalysisResult(
            overallScore=overall,
            sectionCoverage=section_coverage,
            clarityScore=clarity_score,
            onboardingScore=onboarding_score,
            usageExampleScore=usage_score,
            contributionGuidanceScore=contribution_score,
            maintenanceSignalsScore=maintenance_score,
            missingSections=missing,
            findings=findings,
            recommendations=recommendations,
            confidence=confidence,
        )
