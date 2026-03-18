# Production Readiness Checklist

Use this checklist before deploying Repq1 to production.

---

## Infrastructure

- [ ] PostgreSQL: provisioned, backups configured, connection limits tuned
- [ ] Redis: provisioned, persistence (if needed), memory limits
- [ ] Analyzer: deployed and reachable from API (same network or exposed URL)

---

## Configuration

- [ ] `DATABASE_URL` set and valid (required in production)
- [ ] `REDIS_HOST`, `REDIS_PORT` (or `REDIS_URL`) correct
- [ ] `ANALYZER_URL` points to analyzer service
- [ ] `NODE_ENV=production`
- [ ] `CORS_ORIGIN` set to allowed frontend origins (comma-separated, required in production)
- [ ] `JWT_SECRET` set for production auth
- [ ] `INTERNAL_API_KEY` set (required in production; worker sends it for exports/process)
- [ ] `ANALYZER_API_KEY` set (optional; protects analyzer when configured)
- [ ] `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY` for GitHub integration
- [ ] `GITHUB_WEBHOOK_SECRET` matches GitHub App webhook secret
- [ ] `DEV_ALLOW_DEV_USER` not set (or `false`) in production
- [ ] `DEV_USER_ID` not used in production

---

## Security

- [ ] CORS restricted to known origins (`CORS_ORIGIN` required in production)
- [ ] Rate limiting enabled (API: 100 req/min per IP; Analyzer: 60/min per endpoint)
- [ ] Webhook signature validation enabled (`GITHUB_WEBHOOK_SECRET` set)
- [ ] `POST /exports/:id/process` protected by `INTERNAL_API_KEY` (worker sends `X-Internal-Api-Key`)
- [ ] Analyzer protected by `ANALYZER_API_KEY` when set (API and worker send `X-Analyzer-Api-Key`)
- [ ] Secrets not logged (logger redacts `password`, `secret`, `token`, etc.)
- [ ] HTTPS for all external traffic

---

## Health & Monitoring

- [ ] Liveness: `GET /health` (or `GET /health/live`)
- [ ] Readiness: `GET /health/ready` (checks DB, Redis, Analyzer)
- [ ] Orchestrator (K8s, ECS) uses readiness for traffic, liveness for restart
- [ ] Log aggregation: structured JSON logs to stdout, collected by platform
- [ ] Alerts on: readiness failures, high error rate, job failure rate

---

## Reliability

- [ ] Worker retries: all job types have `attempts: 3`, exponential backoff
- [ ] Database migrations applied (`prisma migrate deploy`)
- [ ] Worker and API can reach each other (report.generate → API)
- [ ] Analyzer exception handling: unhandled exceptions return 500 with request_id

---

## Operational

- [ ] Runbooks reviewed: `docs/runbooks/common-failures.md`
- [ ] Seed/trigger scripts not used in production for normal operation
- [ ] Backup/restore tested for PostgreSQL
- [ ] Rollback plan for API, worker, analyzer deployments

---

## Gaps / Future Work

- [ ] Dead-letter queue or failure notifications for jobs
- [ ] Distributed tracing (OpenTelemetry)
- [ ] Secret rotation support
- [ ] Per-endpoint or per-user rate limits (beyond global API limit)
