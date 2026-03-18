.PHONY: install dev build lint format typecheck test docker-up docker-down clean check help

help:
	@echo "Repq1 - Development Commands"
	@echo ""
	@echo "  make install      Install all dependencies"
	@echo "  make docker-up    Start PostgreSQL and Redis"
	@echo "  make docker-down  Stop PostgreSQL and Redis"
	@echo "  make dev          Run all services in development mode"
	@echo "  make dev-web      Run web app only"
	@echo "  make dev-api      Run API only"
	@echo "  make dev-worker   Run worker only"
	@echo "  make dev-analyzer Run Python analyzer only"
	@echo "  make build        Build all packages"
	@echo "  make lint         Lint all packages"
	@echo "  make format       Format code with Prettier"
	@echo "  make typecheck    Type check all packages"
	@echo "  make test         Run tests"
	@echo "  make check        Lint, typecheck, and test (CI)"
	@echo "  make clean        Remove build artifacts"
	@echo ""

install:
	pnpm install
	@cd apps/analyzer && (uv sync 2>/dev/null || pip install -r requirements.txt) || true

docker-up:
	docker-compose up -d

docker-down:
	docker-compose down

dev:
	@echo "Start PostgreSQL and Redis first: make docker-up"
	@echo "Then run: pnpm dev"
	pnpm dev

dev-web:
	pnpm dev:web

dev-api:
	pnpm dev:api

dev-worker:
	pnpm dev:worker

dev-analyzer:
	cd apps/analyzer && uv run uvicorn src.main:app --reload --host 0.0.0.0 --port 8000

build:
	pnpm build

lint:
	pnpm lint

format:
	pnpm format

format-check:
	pnpm format:check

typecheck:
	pnpm typecheck

test:
	pnpm test

check: lint typecheck test
	@echo "All checks passed"

clean:
	pnpm clean
