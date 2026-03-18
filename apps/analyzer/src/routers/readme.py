"""README analysis endpoint."""

from fastapi import APIRouter, Request

from src.limiter import limiter
from src.readme import ReadmeAnalysisRequest, ReadmeAnalysisResult, ReadmeScoringEngine

router = APIRouter(prefix="/analyze", tags=["analyze"])

_engine = ReadmeScoringEngine()


@router.post("/readme", response_model=ReadmeAnalysisResult)
@limiter.limit("60/minute")
def analyze_readme(request: Request, body: ReadmeAnalysisRequest) -> ReadmeAnalysisResult:
    """Analyze README content and return structured quality assessment."""
    return _engine.analyze(body)
