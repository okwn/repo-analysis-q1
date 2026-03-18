"""Structure analysis endpoint."""

from fastapi import APIRouter, Request

from src.limiter import limiter
from src.structure import StructureAnalysisRequest, StructureScoringEngine

router = APIRouter(prefix="/analyze", tags=["analyze"])

_engine = StructureScoringEngine()


@router.post("/structure")
@limiter.limit("60/minute")
def analyze_structure(request: Request, body: StructureAnalysisRequest):
    """Analyze repository structure and return scores, findings, recommendations."""
    return _engine.analyze(body)
