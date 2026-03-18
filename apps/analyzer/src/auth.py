"""API key auth for analyzer. When ANALYZER_API_KEY is set, require it."""

import os

from fastapi import Header, HTTPException


async def verify_api_key(
    x_analyzer_api_key: str | None = Header(None, alias="X-Analyzer-Api-Key"),
    authorization: str | None = Header(None),
) -> None:
    expected = os.environ.get("ANALYZER_API_KEY")
    if not expected:
        return

    provided = None
    if x_analyzer_api_key:
        provided = x_analyzer_api_key
    elif authorization and authorization.startswith("Bearer "):
        provided = authorization[7:]

    if not provided or provided != expected:
        raise HTTPException(status_code=401, detail="Invalid or missing API key")
