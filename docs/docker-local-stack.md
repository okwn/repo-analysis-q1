# Docker Local Stack

Run the full Repq1 system locally with Docker Compose.

## Prerequisites

- Docker and Docker Compose
- (Optional) pnpm on host for seed and trigger-analysis

## Container Services

| Service  | Port | Description                     |
| -------- | ---- | ------------------------------- |
| postgres | 5432 | PostgreSQL database             |
| redis    | 6379 | Redis for BullMQ                |
| api      | 3001 | NestJS API                      |
| worker   | -    | BullMQ job processor            |
| analyzer | 8000 | Python FastAPI analysis service |
| web      | 3000 | Next.js frontend                |

## Startup Steps

### 1. Build and start all services

```bash
docker compose up -d --build
```

This builds images and starts services in order: postgres, redis → api, analyzer → worker, web.

### 2. Wait for API to be ready

Migrations run automatically on API startup. Wait until the API responds:

```bash
curl -s http://localhost:3001/health | jq
# {"status":"ok","service":"repq1-api"}
```

### 3. Seed the database (first run only)

From the project root on your host (requires pnpm and DATABASE_URL):

```bash
DATABASE_URL=postgresql://repq1:repq1_dev@localhost:5432/repq1 pnpm db:seed
```

Or run seed inside the API container:

```bash
docker compose exec api sh -c "cd apps/api && npx prisma db seed"
```

### 4. Trigger analysis (optional)

To trigger analysis for seeded repositories, either:

**From host** (requires pnpm and env vars):

```bash
DATABASE_URL=postgresql://repq1:repq1_dev@localhost:5432/repq1 REDIS_HOST=localhost REDIS_PORT=6379 pnpm db:trigger-analysis
```

**From API container** (uses container env):

```bash
docker compose exec api sh -c "cd apps/api && npx ts-node scripts/trigger-analysis.ts"
```

Or use the web UI: open http://localhost:3000 (dev login first at /auth/dev), go to a repo, click "Run analysis".

### 5. Access the app

- **Web UI**: http://localhost:3000
- **API**: http://localhost:3001
- **API health**: http://localhost:3001/health
- **API readiness**: http://localhost:3001/health/ready
- **Analyzer**: http://localhost:8000

## Environment Variables

| Variable            | Default                                          | Used by                      |
| ------------------- | ------------------------------------------------ | ---------------------------- |
| DATABASE_URL        | postgresql://repq1:repq1_dev@postgres:5432/repq1 | api, worker                  |
| REDIS_HOST          | redis                                            | api, worker                  |
| REDIS_PORT          | 6379                                             | api, worker                  |
| ANALYZER_URL        | http://analyzer:8000                             | api                          |
| API_URL             | http://api:3001                                  | worker                       |
| NEXT_PUBLIC_API_URL | http://api:3001                                  | web (server-side proxy)      |
| DEV_ALLOW_DEV_USER  | true                                             | api (enables /auth/dev-user) |

## Manual Configuration

- **GitHub App**: For real GitHub integration, set `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_WEBHOOK_SECRET` in the api service. Without these, webhook and repo sync are not available; seeded repos work for analysis.
- **Auth**: For dev, use `DEV_ALLOW_DEV_USER=true` and visit `/auth/dev` to sign in as a seeded user.

## Stopping

```bash
docker compose down
```

To remove volumes (data):

```bash
docker compose down -v
```

## Logs

```bash
docker compose logs -f
docker compose logs -f api
docker compose logs -f worker
```

## Troubleshooting

- **API fails to start**: Check postgres and redis are healthy. `docker compose ps` and `docker compose logs api`.
- **Worker not processing jobs**: Ensure Redis is up and API is reachable from worker (API_URL).
- **Analysis stuck**: Check analyzer is running and reachable: `curl http://localhost:8000/health`.
- **Web not loading**: Ensure API is up; web proxies API requests to the api service.
