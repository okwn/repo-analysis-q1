"""Analysis endpoints - score (mocked). Structure analysis is in structure router."""

from datetime import datetime

from fastapi import APIRouter, Request

from src.limiter import limiter
from src.schemas import Finding, ScoreRequest, ScoreResult

router = APIRouter(prefix="/analyze", tags=["analyze"])


def _mock_finding(category: str, severity: str, title: str) -> Finding:
    return Finding(
        id=f"finding-{category}-1",
        category=category,
        severity=severity,
        title=title,
        description=f"Mock finding for {title}",
        suggestion="Implement full analysis in next phase",
    )


@router.post("/score", response_model=ScoreResult)
@limiter.limit("60/minute")
def analyze_score(request: Request, body: ScoreRequest) -> ScoreResult:
    """Compute overall score - DEPRECATED (mocked). Use readme + structure + aggregate instead."""
    return ScoreResult(
        overall=72,
        readme=75,
        structure=80,
        issue_pr_health=65,
        technical_debt=70,
        analyzed_at=datetime.utcnow().isoformat() + "Z",
        findings=[
            _mock_finding("technical_debt", "warning", "Mock technical debt signal"),
            _mock_finding("issues", "info", "Issue/PR health placeholder"),
        ],
    )
