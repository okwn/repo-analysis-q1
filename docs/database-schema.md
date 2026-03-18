# Repq1 Database Schema

## Overview

PostgreSQL schema managed by Prisma ORM. Supports multi-tenant workspaces, GitHub installations, repositories, and analysis runs.

## Entity Relationship Summary

```
User ──┬── WorkspaceMember ── Workspace
       │
Workspace ── GithubInstallation ── Repository ── AnalysisRun ──┬── ScoreCard
                                                               ├── Finding
                                                               ├── JobExecution
                                                               └── ReportExport
```

## Models

| Model                  | Description                                                             |
| ---------------------- | ----------------------------------------------------------------------- |
| **User**               | Platform user (email, name, avatar)                                     |
| **Workspace**          | Team/organization container                                             |
| **WorkspaceMember**    | User membership in workspace (role: OWNER, ADMIN, MEMBER)               |
| **GithubInstallation** | GitHub App installation linked to workspace                             |
| **Repository**         | Repo synced from GitHub (belongs to installation)                       |
| **AnalysisRun**        | Single analysis execution (status: PENDING, RUNNING, COMPLETED, FAILED) |
| **ScoreCard**          | Aggregated scores for an analysis run                                   |
| **Finding**            | Individual finding (severity: INFO, WARNING, CRITICAL)                  |
| **JobExecution**       | BullMQ job execution record                                             |
| **ReportExport**       | Exported report (status: PENDING, PROCESSING, COMPLETED, FAILED)        |

## Enums

- **WorkspaceRole**: OWNER, ADMIN, MEMBER
- **AnalysisStatus**: PENDING, RUNNING, COMPLETED, FAILED
- **FindingSeverity**: INFO, WARNING, CRITICAL
- **ReportExportStatus**: PENDING, PROCESSING, COMPLETED, FAILED

## Migrations

```bash
# From repo root
pnpm db:migrate

# Or from apps/api
pnpm db:migrate
```

## Seed

```bash
pnpm db:seed
```

Creates: 1 user, 1 workspace, 1 installation, 3 repositories, 2 analysis runs with scorecards and findings.
