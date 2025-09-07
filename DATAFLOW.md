# Dataflow Overview

```mermaid
graph TD
  UI[Next.js PWA] -->|JWT| APIGW[Nest API Gateway]
  APIGW -->|events| NATS
  APIGW -->|DB| PG[(Postgres + pgvector)]
  APIGW -->|S3| MINIO[(MinIO)]
  Vision -->|labels| PG
  SpecIngestor -->|chunks| PG
  Indexer -->|embeddings| PG
  LabelStudio -->|datasets| Datasets[(datasets/)]
```
