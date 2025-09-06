SHELL := /usr/bin/env bash

.PHONY: dev-up dev-down seed logs

dev-up:
	docker compose -f infra/docker/docker-compose.dev.yml up -d

dev-down:
	docker compose -f infra/docker/docker-compose.dev.yml down -v

seed:
	bash infra/docker/seed/create-buckets.sh

logs:
	docker compose -f infra/docker/docker-compose.dev.yml logs -f --tail=200

