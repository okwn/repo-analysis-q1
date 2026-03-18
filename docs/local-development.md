# Local Development Guide

## Prerequisites

- **Node.js** 20+
- **pnpm** 9+
- **Docker** and **Docker Compose** (for PostgreSQL and Redis)
- **Python** 3.11+ (for analyzer)
- **uv** (recommended) or **pip** (for Python deps)

## Quick Start

### 1. Clone and Install

```bash
git clone <repo-url>
cd repo-analysis-q1
pnpm install
```

### 2. Start Infrastructure

```bash
make docker-up
# or: docker-compose up -d
```

### 3. Configure Environment

Copy `.env.example` to `.env` in each app that needs it:

```bash
cp apps/web/.env.example apps/web/.env
cp apps/api/.env.example apps/api/.env
cp apps/worker/.env.example apps/worker/.env
cp apps/analyzer/.env.example apps/analyzer/.env
```

### 4. Run Services

**Option A: All at once (parallel)**

```bash
pnpm dev
```

**Option B: Individually (recommended for debugging)**

```bash
# Terminal 1 - Web
pnpm dev:web
# or: make dev-web

# Terminal 2 - API
pnpm dev:api
# or: make dev-api

# Terminal 3 - Worker
pnpm dev:worker
# or: make dev-worker

# Terminal 4 - Analyzer (Python)
make dev-analyzer
# or: cd apps/analyzer && uv run uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

## Service URLs

| Service           | URL                               |
| ----------------- | --------------------------------- |
| Web               | http://localhost:3000             |
| Web Dashboard     | http://localhost:3000/dashboard   |
| API               | http://localhost:3001             |
| API Health        | http://localhost:3001/health      |
| API Health (deps) | http://localhost:3001/health/deps |
| Analyzer          | http://localhost:8000             |
| Analyzer Docs     | http://localhost:8000/docs        |
| Analyzer Health   | http://localhost:8000/health      |

See [endpoints.md](endpoints.md) for full API reference.

## Python Analyzer Setup

Using **uv** (recommended):

```bash
cd apps/analyzer
uv sync
uv run uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

Using **pip**:

```bash
cd apps/analyzer
python -m venv .venv
.venv\Scripts\activate   # Windows
# source .venv/bin/activate  # macOS/Linux
pip install -r requirements.txt
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

## Linting and Formatting

```bash
# Lint all packages
pnpm lint

# Format all code
pnpm format

# Check formatting
pnpm format:check

# Type check
pnpm typecheck
```

## Build

```bash
pnpm build
```

## Clean

```bash
pnpm clean
make clean
```

## Troubleshooting

### PostgreSQL connection refused

Ensure Docker is running and `make docker-up` has been executed. Check with:

```bash
docker-compose ps
```

### Redis connection refused

Same as PostgreSQL — ensure Redis container is up. Default: `localhost:6379`.

### Port already in use

Change `PORT` in the respective app's `.env` or in `next.config.js` for the web app.
