# Common Failures Runbook

## Overview

This runbook covers frequent failure scenarios for Repq1 and how to diagnose and resolve them.

---

## 1. API won't start

**Symptoms:** Process exits immediately, health check fails.

**Checks:**

- `DATABASE_URL` is set and PostgreSQL is reachable
- `NODE_ENV=production` requires `DATABASE_URL`
- Config validation: check startup logs for "Config validation failed"
- Port 3001 (or `PORT`) is not in use

**Resolution:**

```bash
# Verify DB connectivity
psql $DATABASE_URL -c "SELECT 1"

# Check config
NODE_ENV=development pnpm run start  # Bypass prod checks for local debug
```

---

## 2. Health /ready returns unhealthy

**Symptoms:** `GET /health/ready` returns `ready: false` or `status: "unhealthy"`.

**Checks:**

- **database**: PostgreSQL connection. Check `DATABASE_URL`, network, DB process.
- **redis**: Redis connection. Check `REDIS_HOST`, `REDIS_PORT`, Redis process.
- **analyzer**: Analyzer service at `ANALYZER_URL`. Analyzer down = degraded (not unhealthy).

**Resolution:**

```bash
# Test DB
psql $DATABASE_URL -c "SELECT 1"

# Test Redis
redis-cli -h $REDIS_HOST -p $REDIS_PORT ping

# Test Analyzer
curl $ANALYZER_URL/health
```

---

## 3. Worker jobs failing repeatedly

**Symptoms:** Jobs in `failed` state, `JobExecution` records with `status: "failed"`.

**Checks:**

- Worker logs: structured JSON with `jobId`, `jobName`, `error`, `stack`
- `JobExecution.metadata` for failure details
- Redis connectivity (worker uses same Redis as API)
- For `repo.analyze`: Analyzer URL, GitHub App credentials
- For `report.generate`: API URL (worker calls `POST /exports/:id/process`)

**Resolution:**

- Ensure `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY` for repo/installation jobs
- Ensure `API_URL` for report.generate (default `http://localhost:3001`)
- Ensure `ANALYZER_URL` for repo.analyze (default `http://localhost:8000`)
- Check BullMQ dashboard or Redis for job state

---

## 4. Webhook signature validation failing

**Symptoms:** `Invalid webhook signature` in logs, GitHub webhook deliveries show 400.

**Checks:**

- `GITHUB_WEBHOOK_SECRET` matches the secret configured in GitHub App
- Raw body is preserved (API uses `rawBody: true` for webhook route)
- Signature header: `x-hub-signature-256` (not `x-hub-signature`)

**Resolution:**

- Regenerate webhook secret in GitHub App settings if rotated
- Ensure no proxy/middleware modifies the request body before validation

---

## 5. Analysis run stuck in SYNCING/ANALYZING

**Symptoms:** `AnalysisRun.status` never reaches COMPLETED, no scorecard.

**Checks:**

- Worker logs for `repo.analyze` job
- Analyzer service health and logs
- GitHub token (installation) - may be revoked or expired
- `JobExecution` for the run: `status`, `error`, `metadata`

**Resolution:**

- Restart worker after fixing Analyzer/GitHub
- Re-trigger analysis from UI (creates new run)
- Check Analyzer logs for Python exceptions

---

## 6. Export stuck in PENDING/PROCESSING

**Symptoms:** Export never completes, no download available.

**Checks:**

- Worker processing `report.generate` jobs
- Worker can reach `API_URL` (POST /exports/:id/process)
- API logs for process endpoint errors

**Resolution:**

- Ensure worker is running and has `API_URL` set
- Check API is reachable from worker network
- Re-create export if worker was down during processing

---

## 7. Rate limit (429) on API

**Symptoms:** Clients receive 429 Too Many Requests.

**Checks:**

- Default: 100 requests per 60 seconds per IP
- Health endpoints are excluded (`@SkipThrottle()`)

**Resolution:**

- Reduce request frequency
- Use `CORS_ORIGIN` to restrict origins if needed
- Consider increasing limit in `ThrottlerModule.forRoot` for high-traffic deployments

---

## 8. CORS errors in browser

**Symptoms:** Browser blocks requests with CORS policy errors.

**Checks:**

- `CORS_ORIGIN` env var: comma-separated list of allowed origins
- If unset, CORS allows all origins (development default)

**Resolution:**

```bash
# Production: restrict to your frontend
CORS_ORIGIN=https://app.repq1.example.com,https://repq1.example.com
```

---

## Log correlation

All structured logs include:

- **API**: `requestId` (from `x-request-id` header or generated)
- **Worker**: `jobId`, `jobName`, `analysisRunId` where applicable
- **Analyzer**: `request_id` in JSON logs

Use these to trace a request across services.
