# GitHub Integration Architecture

## Overview

Repq1 uses a GitHub App for repository access. Webhooks drive the sync flow; no polling.

## Sync Flow: Webhook to Database

```
GitHub Webhook (POST /github/webhooks)
        │
        ▼
┌───────────────────┐
│ 1. Validate       │  HMAC-SHA256 signature
│    signature      │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│ 2. Store delivery │  WebhookDelivery (idempotency by deliveryId)
│    log            │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│ 3. Route event    │  installation | installation_repositories | repository
│    (fast, inline) │
└─────────┬─────────┘
          │
          ├── installation.created/updated
          │   ├── Upsert Workspace + GithubInstallation
          │   └── Enqueue installation.sync
          │
          ├── installation_repositories.added
          │   └── Enqueue repo.sync (per repo)
          │
          ├── installation_repositories.removed
          │   └── Delete Repository records
          │
          └── repository.created/renamed/transferred
              └── Enqueue repo.sync
          │
          ▼
┌───────────────────┐
│ 4. Return 200    │  Webhook handler returns immediately
└───────────────────┘

Worker: installation.sync
        │
        ▼
┌───────────────────┐
│ Fetch repos from  │  GET /installation/repositories
│ GitHub API        │
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│ Enqueue repo.sync │  One job per repository
│ for each repo     │
└───────────────────┘

Worker: repo.sync
        │
        ▼
┌───────────────────┐
│ Fetch repo        │  GET /repos/{owner}/{repo}
│ metadata          │  GET /repos/{owner}/{repo}/readme
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│ Upsert Repository │  Create or update DB record
└─────────┬─────────┘
          │
          ▼
┌───────────────────┐
│ Enqueue           │  Triggers analysis pipeline
│ repo.analyze      │
└───────────────────┘
```

## Idempotency

- **WebhookDelivery.deliveryId**: Unique per delivery (X-GitHub-Delivery). Duplicate deliveries are skipped.
- **Repository**: Upsert by `(installationId, fullName)`.
- **GithubInstallation**: Upsert by `installationId`.

## Safety

- Webhook handler does minimal work: validate, log, route, enqueue.
- No long-running or external calls in the webhook path.
- All GitHub API calls happen in workers.
