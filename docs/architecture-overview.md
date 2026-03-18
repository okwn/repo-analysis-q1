# Repq1 Architecture Overview

## Product Vision

Repq1 is a GitHub repository intelligence platform that analyzes repositories and produces actionable reports across multiple dimensions:

- **README quality** — Structure, completeness, and clarity
- **Repository structure** — Organization, conventions, and discoverability
- **Issue and PR health** — Activity, resolution time, and staleness
- **Technical debt signals** — Code quality indicators and maintenance burden
- **Overall engineering health score** — Weighted composite score

## High-Level Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Web App   │────▶│  NestJS API │────▶│   Worker    │
│  (Next.js)  │     │             │     │  (BullMQ)   │
└─────────────┘     └──────┬──────┘     └──────┬──────┘
                           │                    │
                           │                    │
                           ▼                    ▼
                    ┌─────────────┐     ┌─────────────┐
                    │  PostgreSQL │     │   Redis     │
                    └─────────────┘     └──────┬──────┘
                                               │
                                               ▼
                                        ┌─────────────┐
                                        │  Analyzer   │
                                        │ (FastAPI)   │
                                        └─────────────┘
```

## Monorepo Structure

```
repo-analysis-q1/
├── apps/
│   ├── web/          # Next.js frontend
│   ├── api/          # NestJS REST API
│   ├── worker/       # BullMQ job processor
│   └── analyzer/     # Python FastAPI analysis service
├── packages/
│   ├── shared/       # Types, score contracts, constants
│   └── config/       # ESLint, TypeScript, Prettier configs
├── docs/
├── docker-compose.yml
└── package.json
```

## Service Responsibilities

| Service      | Stack                | Responsibility                                      |
| ------------ | -------------------- | --------------------------------------------------- |
| **web**      | Next.js + TypeScript | User interface, dashboards, report visualization    |
| **api**      | NestJS               | REST API, orchestration, persistence, job queuing   |
| **worker**   | TypeScript + BullMQ  | Background job processing, calls analyzer           |
| **analyzer** | Python FastAPI       | Heavy analysis logic (GitHub API, parsing, scoring) |

## Data Flow

1. **User** submits a repository URL via the web app
2. **API** validates input, creates a job, enqueues to Redis
3. **Worker** picks up the job, calls the **Analyzer** service
4. **Analyzer** fetches repo data, runs analysis, returns scores
5. **Worker** persists results via API or direct DB access
6. **Web** polls or uses WebSockets for real-time report display

## Infrastructure

- **PostgreSQL** — Primary data store (repos, analyses, users)
- **Redis** — BullMQ job queue, caching, sessions

## Design Principles

- **Modular** — Each app has a clear boundary; shared code lives in `packages/shared`
- **Scalable** — Worker can scale horizontally; analyzer is stateless
- **Pragmatic** — Not over-engineered; add complexity only when needed
