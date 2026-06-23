# ═══════════════════════════════════════════════════════════════
# AutoTradeX Dubai — Makefile
# Usage: make <command>
# ═══════════════════════════════════════════════════════════════

.PHONY: help up down logs build fresh shell-api shell-web shell-db \
        migrate seed test lint ps pull deploy status

# Colors
GREEN  := \033[0;32m
YELLOW := \033[0;33m
BLUE   := \033[0;34m
RED    := \033[0;31m
NC     := \033[0m

# ── Default target ───────────────────────────────────────────
.DEFAULT_GOAL := help

help: ## Show this help
	@echo ""
	@echo "  $(BLUE)AutoTradeX Dubai — Docker Commands$(NC)"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
	  awk 'BEGIN {FS = ":.*?## "}; {printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2}'
	@echo ""

# ── Core lifecycle ───────────────────────────────────────────
up: ## Start all core services (api, web, db, redis, es)
	@echo "$(GREEN)▶ Starting AutoTradeX...$(NC)"
	@cp -n .env.example .env 2>/dev/null || true
	docker compose up -d
	@echo ""
	@echo "$(GREEN)✅ Services running:$(NC)"
	@echo "   Web:           http://localhost:3000"
	@echo "   API:           http://localhost:4000"
	@echo "   API Swagger:   http://localhost:4000/api/docs"
	@echo "   Postgres:      localhost:5432"
	@echo "   Redis:         localhost:6379"
	@echo "   Elasticsearch: localhost:9200"
	@echo ""

up-tools: ## Start with dev tools (Kibana, Mailhog, Redis Commander, LocalStack)
	docker compose --profile tools up -d

up-full: ## Start everything including nginx proxy
	docker compose --profile tools --profile proxy up -d

down: ## Stop all services
	@echo "$(YELLOW)■ Stopping AutoTradeX...$(NC)"
	docker compose down

down-v: ## Stop and DELETE all volumes (⚠️  loses data)
	@echo "$(RED)⚠️  This will DELETE all data. Are you sure? [y/N]$(NC)"
	@read ans && [ $${ans:-N} = y ]
	docker compose down -v

restart: ## Restart all services
	docker compose restart

restart-api: ## Restart only the API
	docker compose restart api

restart-web: ## Restart only the web frontend
	docker compose restart web

# ── Build ────────────────────────────────────────────────────
build: ## Build all Docker images
	docker compose build

build-api: ## Build only the API image
	docker compose build api

build-web: ## Build only the web image
	docker compose build web

build-prod: ## Build production images
	docker compose -f docker-compose.prod.yml build

# ── Fresh start ──────────────────────────────────────────────
fresh: ## Wipe everything and start fresh (⚠️  loses data)
	@echo "$(RED)⚠️  Full reset — all data will be lost. Continue? [y/N]$(NC)"
	@read ans && [ $${ans:-N} = y ]
	docker compose down -v --remove-orphans
	docker compose build --no-cache
	docker compose up -d
	@echo "$(GREEN)✅ Fresh environment ready$(NC)"

# ── Logs ─────────────────────────────────────────────────────
logs: ## Follow logs for all services
	docker compose logs -f

logs-api: ## Follow API logs
	docker compose logs -f api

logs-web: ## Follow Web logs
	docker compose logs -f web

logs-db: ## Follow PostgreSQL logs
	docker compose logs -f postgres

logs-es: ## Follow Elasticsearch logs
	docker compose logs -f elasticsearch

# ── Shells ───────────────────────────────────────────────────
shell-api: ## Open bash inside API container
	docker compose exec api sh

shell-web: ## Open bash inside Web container
	docker compose exec web sh

shell-db: ## Open psql inside PostgreSQL container
	docker compose exec postgres psql -U $${POSTGRES_USER:-atx} -d $${POSTGRES_DB:-autotraderx}

shell-redis: ## Open redis-cli
	docker compose exec redis redis-cli -a $${REDIS_PASSWORD:-redis_dev_pass}

# ── Database ─────────────────────────────────────────────────
migrate: ## Run DB migrations
	docker compose exec api npm run migration:run

migrate-revert: ## Revert last migration
	docker compose exec api npm run migration:revert

seed: ## Seed database with sample data
	docker compose exec api npm run seed

seed-dealers: ## Load 42 real Dubai Free-Zone dealers into PostgreSQL (idempotent)
	@echo "$(GREEN)▶ Seeding real Dubai dealers...$(NC)"
	docker compose run --rm db-seeder
	@echo "$(GREEN)✅ Dealers seeded$(NC)"

seed-catalog: ## Load 44 brands + 136+ models catalog (idempotent, used by AI vision matcher)
	@echo "$(GREEN)▶ Seeding vehicle catalog (brands + models + parent_group hierarchy)...$(NC)"
	docker compose run --rm catalog-seeder
	@echo "$(GREEN)✅ Catalog seeded$(NC)"

seed-all: ## Run all seeders (dealers + catalog)
	$(MAKE) seed-dealers
	$(MAKE) seed-catalog

first-up: ## Bring everything up AND seed (dealers + catalog). Use on a fresh server.
	$(MAKE) up
	$(MAKE) seed-dealers
	$(MAKE) seed-catalog

db-backup: ## Backup PostgreSQL to ./backups/
	@mkdir -p backups
	docker compose exec postgres pg_dump \
	  -U $${POSTGRES_USER:-atx} $${POSTGRES_DB:-autotraderx} \
	  | gzip > backups/atx_backup_$$(date +%Y%m%d_%H%M%S).sql.gz
	@echo "$(GREEN)✅ Backup saved to backups/$(NC)"

db-restore: ## Restore from backup: make db-restore FILE=backups/atx_backup_xxx.sql.gz
	@test -n "$(FILE)" || (echo "Usage: make db-restore FILE=backups/xxx.sql.gz" && exit 1)
	zcat $(FILE) | docker compose exec -T postgres psql \
	  -U $${POSTGRES_USER:-atx} $${POSTGRES_DB:-autotraderx}

# ── Tests ────────────────────────────────────────────────────
test: ## Run all tests
	docker compose exec api npm run test

test-e2e: ## Run end-to-end tests
	docker compose exec api npm run test:e2e

test-watch: ## Run tests in watch mode
	docker compose exec api npm run test:watch

lint: ## Lint all code
	docker compose exec api npm run lint
	docker compose exec web npm run lint

# ── Status ───────────────────────────────────────────────────
ps: ## Show running containers and ports
	docker compose ps

status: ## Health check all services
	@echo "$(BLUE)AutoTradeX Service Status$(NC)"
	@echo "──────────────────────────────────────"
	@docker compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"
	@echo ""
	@echo "$(BLUE)API Health:$(NC)"
	@curl -sf http://localhost:4000/health | python3 -m json.tool 2>/dev/null || echo "  ❌ API not responding"
	@echo ""
	@echo "$(BLUE)Elasticsearch:$(NC)"
	@curl -sf http://localhost:9200/_cluster/health | python3 -m json.tool 2>/dev/null || echo "  ❌ ES not responding"

pull: ## Pull latest images from registry
	docker compose pull

# ── Production ───────────────────────────────────────────────
deploy: ## Deploy to production server
	docker compose -f docker-compose.prod.yml pull
	docker compose -f docker-compose.prod.yml up -d --no-build
	docker compose -f docker-compose.prod.yml exec api npm run migration:run

deploy-build: ## Build + deploy to production
	docker compose -f docker-compose.prod.yml build
	docker compose -f docker-compose.prod.yml up -d

# ── Elasticsearch ─────────────────────────────────────────────
es-status: ## Check Elasticsearch cluster health
	curl -s http://localhost:9200/_cluster/health | python3 -m json.tool

es-indices: ## List Elasticsearch indices
	curl -s http://localhost:9200/_cat/indices?v

es-create-index: ## Create vehicles index in Elasticsearch
	curl -X PUT http://localhost:9200/vehicles \
	  -H 'Content-Type: application/json' \
	  -d @infrastructure/elasticsearch/vehicles-mapping.json
