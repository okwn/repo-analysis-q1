# Repq1 API Endpoints

## Web App (Next.js)

| URL                              | Description                         |
| -------------------------------- | ----------------------------------- |
| http://localhost:3000            | Product overview                    |
| http://localhost:3000/dashboard  | Dashboard with repository list      |
| http://localhost:3000/repos/[id] | Repository detail and analysis runs |

## API (NestJS)

Base URL: http://localhost:3001

| Method | Endpoint                        | Description                                |
| ------ | ------------------------------- | ------------------------------------------ |
| GET    | /health                         | API health check                           |
| GET    | /health/deps                    | Dependency health (analyzer)               |
| GET    | /repositories                   | List repositories                          |
| GET    | /repositories/:id               | Get repository by ID                       |
| GET    | /analysis/runs/:repositoryId    | Get analysis runs for repo                 |
| POST   | /analysis/trigger/:repositoryId | Trigger analysis (enqueues job)            |
| GET    | /analysis/score/:owner/:repo    | Get score (readme + structure + aggregate) |
| GET    | /github/status                  | GitHub integration status                  |

## Analyzer (FastAPI)

Base URL: http://localhost:8000

| Method | Endpoint           | Description                                              |
| ------ | ------------------ | -------------------------------------------------------- |
| GET    | /health            | Analyzer health check                                    |
| POST   | /analyze/readme    | Analyze README content                                   |
| POST   | /analyze/structure | Analyze repo structure                                   |
| POST   | /analyze/score     | (Deprecated) Mock score. Use readme + structure instead. |

Docs: http://localhost:8000/docs

## Analysis Run Status (AnalysisStatus)

- `QUEUED` - Job queued
- `SYNCING` - Fetching from GitHub
- `ANALYZING` - Running analyzer
- `SCORING` - Aggregating scores
- `COMPLETED` - Done
- `FAILED` - Error

## Worker (BullMQ)

No HTTP endpoints. Processes jobs from Redis queues:

- `repo.sync` - Sync repository data
- `repo.analyze` - Run analysis
- `report.generate` - Generate report
