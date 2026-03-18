# Repq1 Analyzer - Python FastAPI service
FROM python:3.11-slim

WORKDIR /app

COPY apps/analyzer/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY apps/analyzer/src ./src
COPY apps/analyzer/pyproject.toml .

EXPOSE 8000
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]
