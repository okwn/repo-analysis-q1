"""
Structure scoring engine - orchestrates analysis.

Deterministic, heuristic-based. Extensible for deeper analysis later.
"""

from src.structure.models import StructureAnalysisRequest, StructureAnalysisResult
from src.structure.scoring import (
    _score_structure,
    _score_organization,
    _score_test_presence,
    _score_config_hygiene,
    _score_maintainability,
    _score_technical_debt,
    _compute_confidence,
    _detect_patterns,
)
from src.structure.findings import generate_findings, generate_recommendations


class StructureScoringEngine:
    """
    Rule-based repository structure scoring engine.

    Deterministic, no AST parsing.
    """

    def analyze(self, request: StructureAnalysisRequest) -> StructureAnalysisResult:
        """Run full structure analysis."""
        paths = list(request.file_tree or request.paths or [])
        if request.key_filenames:
            paths = list(set(paths) | set(request.key_filenames))
        if request.config_filenames:
            paths = list(set(paths) | set(request.config_filenames))

        structure_score = _score_structure(paths)
        organization_score = _score_organization(paths)
        test_score = _score_test_presence(paths)
        config_score = _score_config_hygiene(paths)
        maintainability_score = _score_maintainability(paths)
        tech_debt_score = _score_technical_debt(paths)

        findings = generate_findings(
            paths,
            structure_score,
            test_score,
            config_score,
            tech_debt_score,
        )
        recommendations = generate_recommendations(
            paths,
            structure_score,
            test_score,
            config_score,
        )
        detected_patterns = _detect_patterns(paths)
        confidence = _compute_confidence(paths)

        return StructureAnalysisResult(
            structureScore=structure_score,
            maintainabilityScore=maintainability_score,
            organizationScore=organization_score,
            testPresenceScore=test_score,
            configHygieneScore=config_score,
            technicalDebtScore=tech_debt_score,
            findings=findings,
            recommendations=recommendations,
            detectedPatterns=detected_patterns,
            confidence=confidence,
        )
