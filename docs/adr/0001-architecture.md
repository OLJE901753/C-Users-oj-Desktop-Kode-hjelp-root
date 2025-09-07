# ADR 0001: Platform Architecture

- Status: Accepted
- Date: 2025-01-01

## Context
A monorepo powering a field-operations platform. Goals: fast capture, human-in-the-loop QA, searchable specs, and KPI-driven improvement; low-cost OSS infra and vendor independence.

## Decision
- Monorepo with pnpm + Turbo; services in `services/`, shared libs under `libs/`, infra in `infra/`.
- API Gateway (NestJS) as single entrypoint; services for media ingestion, spec ingestion, indexer, quiz, vision.
- Postgres + pgvector for semantic search; NATS for events; MinIO for media; Keycloak for auth.
- Zod contracts in `libs/contracts`; common helpers in `libs/common` (auth, audit, vector, flags).
- Docker Compose for dev; Helm for staging/prod. CI builds images, scans, runs tests, pushes to Harbor.

## Consequences
- Clear ownership per service; typed contracts reduce drift.
- Cheap to run locally and in the cloud; avoids lock-in.
- Adds learning curve (Nest, Prisma, vector search), offset by docs and runbooks.
