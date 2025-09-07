SHELL := /usr/bin/env bash

.PHONY: dev-up dev-down seed logs demo

dev-up:
	docker compose -f infra/docker/docker-compose.dev.yml up -d

dev-down:
	docker compose -f infra/docker/docker-compose.dev.yml down -v

seed:
	bash infra/docker/seed/create-buckets.sh
	@echo "Seeding demo DB schema"
	@docker compose -f infra/docker/docker-compose.dev.yml exec -T postgres psql -U postgres -d hitec -f ops/migrations/sql/001_init.sql
	@docker compose -f infra/docker/docker-compose.dev.yml exec -T postgres psql -U postgres -d hitec -f ops/migrations/sql/002_media_sha.sql
	@docker compose -f infra/docker/docker-compose.dev.yml exec -T postgres psql -U postgres -d hitec -f ops/migrations/sql/003_vision_label_cols.sql
	@docker compose -f infra/docker/docker-compose.dev.yml exec -T postgres psql -U postgres -d hitec -f ops/migrations/sql/004_spec_chunk_nullable.sql

demo:
	python3 datasets/generate_specs.py || true
	python3 datasets/generate_media.py || true
	python3 datasets/generate_comms.py || true
	python3 datasets/generate_events.py || true
	@echo "Upload media placeholders to MinIO"
	@docker compose -f infra/docker/docker-compose.dev.yml exec -T minio sh -lc "mc alias set local http://localhost:9000 minio minio123 >/dev/null 2>&1 || true; mc mb -p local/hitec-media || true; mc cp -q /data/*.jpg local/hitec-media/ || true" || true

logs:
	docker compose -f infra/docker/docker-compose.dev.yml logs -f --tail=200

