# Contributing to Repq1

Thank you for your interest in contributing. This document provides guidelines for contributing to the project.

## Code of Conduct

By participating, you agree to uphold our [Code of Conduct](CODE_OF_CONDUCT.md).

## Getting Started

1. **Fork and clone** the repository
2. **Install dependencies**: `pnpm install`
3. **Set up environment**: Copy `.env.example` to `.env` in each app
4. **Start infrastructure**: `make docker-up`
5. **Run the app**: `pnpm dev`

See [docs/local-development.md](docs/local-development.md) for detailed setup.

## Development Workflow

### Before Submitting

- Run `pnpm lint` and fix any issues
- Run `pnpm typecheck` to ensure types are correct
- Run `pnpm test` to run the test suite
- Run `pnpm format` to format code

### Branch Naming

- `fix/` — Bug fixes (e.g. `fix/analyzer-timeout`)
- `feat/` — New features (e.g. `feat/export-pdf`)
- `docs/` — Documentation only (e.g. `docs/readme-update`)
- `chore/` — Maintenance (e.g. `chore/deps-update`)

### Commit Messages

Use clear, descriptive commit messages. Prefer present tense:

- `Add score trend chart to dashboard`
- `Fix analyzer timeout for large repos`
- `Update README with Docker instructions`

### Pull Requests

1. Create a branch from `main`
2. Make your changes
3. Ensure all checks pass (`pnpm lint`, `pnpm typecheck`, `pnpm test`)
4. Open a PR with a clear description
5. Address review feedback

See [PULL_REQUEST_TEMPLATE.md](.github/PULL_REQUEST_TEMPLATE.md) for the PR template.

## Project Structure

- `apps/web` — Next.js frontend
- `apps/api` — NestJS API
- `apps/worker` — BullMQ worker
- `apps/analyzer` — Python FastAPI analyzer
- `packages/shared` — Shared types and constants
- `packages/config` — ESLint, TypeScript, Prettier configs

## Reporting Issues

Use [GitHub Issues](https://github.com/okwn/repo-analysis-q1/issues). Include:

- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Environment (OS, Node version, etc.)

## Security

Report security vulnerabilities per [SECURITY.md](SECURITY.md).
