# Repq1 Scoring Model

## Overview

Repq1 produces a composite **Engineering Health Score** (0–100) from five sub-scores. Each dimension has its own scoring logic and contributes to the overall score via configurable weights.

## Score Dimensions

### 1. README Quality (20% weight)

Evaluates the README file for completeness and clarity.

| Metric            | Description                                                    |
| ----------------- | -------------------------------------------------------------- |
| Sections          | Title, description, installation, usage, contributing, license |
| Length            | Adequate content vs. minimal/empty                             |
| Badges            | Build status, coverage, version                                |
| Table of contents | For long READMEs                                               |

### 2. Repository Structure (20% weight)

Evaluates how well the repository is organized.

| Metric            | Description                   |
| ----------------- | ----------------------------- |
| src/ directory    | Source code organization      |
| config/ directory | Configuration discoverability |
| tests/ directory  | Test presence and structure   |
| docs/ directory   | Documentation beyond README   |
| README            | Present and non-empty         |
| LICENSE           | Present                       |
| .gitignore        | Present and sensible          |

### 3. Issue and PR Health (25% weight)

Evaluates community and maintenance health.

| Metric           | Description           |
| ---------------- | --------------------- |
| Open issues      | Count and trend       |
| Open PRs         | Count and trend       |
| Resolution time  | Average time to close |
| Stale issues/PRs | Age-based staleness   |

### 4. Technical Debt (35% weight)

Signals of maintenance burden and code quality.

| Signal        | Description                           |
| ------------- | ------------------------------------- |
| Dependencies  | Outdated, vulnerable, or unmaintained |
| Test coverage | Presence and level                    |
| Linting/CI    | Automated quality checks              |
| Documentation | In-code docs, API docs                |

## Weights (Configurable)

Defined in `@repq1/shared`:

```typescript
SCORE_WEIGHTS = {
  README: 0.2,
  STRUCTURE: 0.2,
  ISSUE_PR_HEALTH: 0.25,
  TECHNICAL_DEBT: 0.35,
};
```

## Score Contracts

All score structures are defined in `packages/shared/src/scores/`. The API, worker, and analyzer use these contracts to ensure consistency.

## Future Extensions

- Custom weights per organization
- Industry-specific scoring profiles
- Historical trend analysis
- Comparative scoring (vs. similar repos)
