"""Repq1 Analyzer - FastAPI service for repository analysis."""

import json
import logging
import os
import uuid
from contextvars import ContextVar

from fastapi import FastAPI, Request, Depends
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from src.routers import analyze, readme, structure
from src.auth import verify_api_key
from src.limiter import limiter

logging.basicConfig(
    level=logging.INFO,
    format='{"timestamp":"%(asctime)s","level":"%(levelname)s","message":"%(message)s","service":"repq1-analyzer"}',
    datefmt="%Y-%m-%dT%H:%M:%S",
)
logger = logging.getLogger("repq1-analyzer")

request_id_ctx: ContextVar[str] = ContextVar("request_id", default="")


app = FastAPI(
    title="Repq1 Analyzer",
    description="Python analysis service for GitHub repository intelligence",
    version="0.1.0",
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

analyze_deps = [Depends(verify_api_key)] if os.environ.get("ANALYZER_API_KEY") else []

app.include_router(readme.router, dependencies=analyze_deps)
app.include_router(structure.router, dependencies=analyze_deps)
app.include_router(analyze.router, dependencies=analyze_deps)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    rid = request.headers.get("x-request-id") or str(uuid.uuid4())
    request_id_ctx.set(rid)
    try:
        response = await call_next(request)
        logger.info(
            json.dumps({
                "message": "request",
                "request_id": rid,
                "method": request.method,
                "path": request.url.path,
                "status": response.status_code,
            })
        )
        response.headers["x-request-id"] = rid
        return response
    except Exception:
        raise


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    rid = request_id_ctx.get() or "unknown"
    logger.error(json.dumps({"message": "Unhandled exception", "request_id": rid, "error": str(exc)}))
    return JSONResponse(status_code=500, content={"detail": "Internal server error", "request_id": rid})


@app.get("/health")
def health():
    return {"status": "ok", "service": "repq1-analyzer"}


@app.get("/")
def root():
    return {"service": "repq1-analyzer", "docs": "/docs"}
