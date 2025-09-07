# Runbook: API Gateway

## Start
```
pnpm --filter api-gateway start:dev
```

## Env
- PORT=4000
- NATS_URL=nats://localhost:4222
- KEYCLOAK_URL, KEYCLOAK_REALM, KEYCLOAK_CLIENT_ID

## Troubleshooting
- 401: check Keycloak token and client settings
- DB errors: ensure Postgres is running and schema migrated
- NATS: verify `nats` service is reachable
