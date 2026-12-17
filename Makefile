# CivicFix Makefile — run `make help` for the list of targets.

.DEFAULT_GOAL := help

.PHONY: help install docker-up docker-down \
        dev-backend worker worker-celery beat \
        install-frontend dev-frontend build-frontend typecheck-frontend \
        migrate migrate-create seed \
        test test-unit test-api test-integration lint check

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[1m%-20s\033[0m %s\n", $$1, $$2}'

install: install-frontend ## Install frontend and backend dependencies
	cd backend && pip install -r requirements.txt

# ── Docker ────────────────────────────────────────────────────────────────────
docker-up: ## Build and start the full stack with Docker Compose
	docker compose up --build

docker-down: ## Stop the stack and remove volumes
	docker compose down -v

# ── Backend ───────────────────────────────────────────────────────────────────
dev-backend: ## Run the FastAPI server with auto-reload on :8000
	cd backend && uvicorn app.main:app --reload --port 8000

worker: ## Run the ARQ report-triage worker (same entrypoint as Dockerfile.worker)
	cd backend && python -m app.worker

worker-celery: ## Run the legacy Celery worker (reports, analytics, emails queues)
	cd backend && celery -A app.workers.celery_app worker --loglevel=info -Q reports,analytics,emails

beat: ## Run the Celery beat scheduler
	cd backend && celery -A app.workers.celery_app beat --loglevel=info

# ── Frontend ──────────────────────────────────────────────────────────────────
install-frontend: ## Install frontend dependencies
	cd frontend && npm ci

dev-frontend: ## Run the Next.js dev server on :3000
	cd frontend && npm run dev

build-frontend: ## Production build of the frontend
	cd frontend && npm run build

typecheck-frontend: ## Type-check the frontend
	cd frontend && npm run typecheck

# ── Database ──────────────────────────────────────────────────────────────────
migrate: ## Apply Alembic migrations
	cd backend && alembic upgrade head

migrate-create: ## Create a migration: make migrate-create msg="add column"
	cd backend && alembic revision --autogenerate -m "$(msg)"

seed: ## Seed the database with demo data
	cd backend && python scripts/seed.py

# ── Testing ───────────────────────────────────────────────────────────────────
test: ## Run the full backend test suite with coverage
	cd backend && pytest -v --cov=app --cov-report=term-missing

test-unit: ## Run backend unit tests
	cd backend && pytest tests/unit/ -v

test-api: ## Run backend API tests
	cd backend && pytest tests/api/ -v

test-integration: ## Run backend integration tests
	cd backend && pytest tests/integration/ -v

# ── Code Quality ──────────────────────────────────────────────────────────────
lint: ## Lint the backend with flake8
	cd backend && python -m flake8 app/ --max-line-length=120 --exclude=__pycache__

check: lint typecheck-frontend test ## Lint, type-check and test everything
