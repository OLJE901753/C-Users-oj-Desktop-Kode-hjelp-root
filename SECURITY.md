# Security

- Auth: Keycloak OIDC, PKCE for web, JWT for services
- Network: TLS at ingress; plan for mesh+mTLS
- Data: RLS by project; vector search restricted by project_uid
- Secrets: load from Vault in staging/prod
- Supply chain: Trivy scans in CI; pinned dependencies where feasible
- Audit: JSON logs + NATS `audit.events`, Grafana Loki dashboards
