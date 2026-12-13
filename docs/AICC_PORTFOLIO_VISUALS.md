# AICC Portfolio Visuals

## Scope and source of truth

Nine technical architecture slides were created for the public AICC case study. Each slide has an English and a Russian variant, for 18 SVG sources and 18 WebP website assets.

The diagrams use the verified architecture facts supplied in the portfolio mission. The private AICC repositories were deliberately not accessed, as required by that mission. No private source paths, credentials, internal infrastructure addresses, endpoints, topic names, schemas, or operational logs are included.

AICC is presented as **Private · in progress**, verified in an isolated kind environment, not as production-ready.

## Visual system

- Deterministic, editable SVG; no AI-generated technical labels or raster diagram source.
- 1920×1080 vector canvas with a 16:9 aspect ratio.
- Dark graphite background, high-contrast typography, restrained gradients and grid.
- Cyan: synchronous/control relationships.
- Violet: asynchronous event flow.
- Emerald: persistence and verified state.
- Amber: boundaries, planned work and known limitations.
- Red: explicit forbidden access or failure semantics only.
- Solid and dashed connectors distinguish interaction styles without an all-to-all service mesh.

## Generation

Generator: `scripts/generate_aicc_architecture.py`

```bash
python3 scripts/generate_aicc_architecture.py --webp
```

The generator uses only the Python standard library to construct SVG. For WebP output it renders the SVG with local headless Chrome at exactly 1920×1080 and converts the lossless render with Pillow using WebP quality 94 and method 6. Temporary Chrome profiles and PNG renders are isolated and removed by the generator.

Useful targeted regeneration:

```bash
python3 scripts/generate_aicc_architecture.py --only 4 --webp
```

## Diagram inventory

All website files are under `images/carousels/ai-command-center/`. Editable sources are under `images/carousels/ai-command-center/source/`.

| Slide | Architecture scope | WebP pair | SVG source pair |
|---|---|---|---|
| 01 | **AICC — AI Command Center.** Users, Gateway, Control Plane, sole-authority Task Orchestrator, Registry, Runtime Integration, Model Catalog, Evaluation, Assets, Audit, Kafka, service-owned PostgreSQL, applicable Redis state and external runtimes. | `slide-01-en.webp`, `slide-01-ru.webp` | `source/slide-01-en.svg`, `source/slide-01-ru.svg` |
| 02 | **Nine Independently Deployable Services.** One concise responsibility and owned PostgreSQL persistence per service; independent build, test, container and deployment boundaries. | `slide-02-en.webp`, `slide-02-ru.webp` | `source/slide-02-en.svg`, `source/slide-02-ru.svg` |
| 03 | **Distributed Communication Model.** Synchronous REST request/response versus asynchronous Kafka publishers, topics and consumers; no invented endpoints or topic names. | `slide-03-en.webp`, `slide-03-ru.webp` | `source/slide-03-en.svg`, `source/slide-03-ru.svg` |
| 04 | **Reliable Event Processing.** Atomic business state plus Outbox, relay, Kafka, consumer, durable PostgreSQL Audit Inbox and idempotent processing; four named publishers, retry/backoff, leases and DEAD state. | `slide-04-en.webp`, `slide-04-ru.webp` | `source/slide-04-en.svg`, `source/slide-04-ru.svg` |
| 05 | **Data Ownership and Persistence.** Nine bounded persistence domains, PostgreSQL, Redis and Kafka; direct cross-service table access is explicitly forbidden. | `slide-05-en.webp`, `slide-05-ru.webp` | `source/slide-05-en.svg`, `source/slide-05-ru.svg` |
| 06 | **Agent Runtime Integration.** AICC governance and execution control, one authoritative orchestrator, adapter-only Runtime Integration and independent external runtimes. | `slide-06-en.webp`, `slide-06-ru.webp` | `source/slide-06-en.svg`, `source/slide-06-ru.svg` |
| 07 | **CI/CD and Software Supply Chain.** Source, Jenkins, tests, dependencies, Docker, Trivy, Syft, CycloneDX/SPDX SBOM, image validation and Helm artifacts; unfinished publication is separated visually. | `slide-07-en.webp`, `slide-07-ru.webp` | `source/slide-07-en.svg`, `source/slide-07-ru.svg` |
| 08 | **Cloud-Native Deployment.** Helm, isolated kind, nine Deployments/Services, completed migration Jobs, probes, resource limits, ConfigMaps/Secrets concepts and unverified NetworkPolicy enforcement. | `slide-08-en.webp`, `slide-08-ru.webp` | `source/slide-08-en.svg`, `source/slide-08-ru.svg` |
| 09 | **Observability and Operational Reliability.** Services/exporters, Prometheus, Grafana and Alertmanager; verified metrics are separated from missing telemetry. | `slide-09-en.webp`, `slide-09-ru.webp` | `source/slide-09-en.svg`, `source/slide-09-ru.svg` |

## Claim boundaries

### Implemented and tested in the supplied project evidence

- Nine independently deployable services with service-owned persistence.
- REST plus Kafka communication.
- Transactional Outbox in Task Orchestrator, Agent Registry, Evaluation and Runtime Integration.
- Durable PostgreSQL Audit Inbox with deduplication.
- At-least-once delivery, idempotent handling, retry/backoff, lease recovery and DEAD-letter state.
- Docker images, Jenkins execution, Trivy scanning, Syft SBOM generation and Helm deployment artifacts.

### Verified in the supplied isolated-kind evidence

- Nine healthy services and nine completed migration Jobs.
- Gateway routing and digest-pinned images.
- Healthy Prometheus targets and loaded alerts.
- PostgreSQL backup/restore and deployment rollback.
- Jenkins pipeline and build-history recovery.

### Planned, incomplete or not confirmed

- GHCR publication, GitOps promotion and Argo CD deployment are not complete.
- NetworkPolicy enforcement was not verified because the tested kind cluster lacked an enforcing CNI.
- Outbox pending/dead metrics and consumer-lag metrics are missing.
- Loki log aggregation and distributed tracing are not confirmed.
- Production readiness is not claimed.

Slide 04 deliberately says **AT-LEAST-ONCE DELIVERY**. It does not claim exactly-once delivery.

## Asset validation

Validation used Python `xml.etree.ElementTree` and Pillow:

- 18 SVG files parsed successfully.
- Every SVG declares `viewBox="0 0 1920 1080"`.
- 18 WebP files decoded successfully as WebP.
- Every WebP is exactly 1920×1080 and mathematically 16:9.
- Every expected EN/RU filename exists and matches the existing manifest path construction.
- The manifest contract remains `count: 9` and `base: "images/carousels/ai-command-center"`.

Visual inspection covered EN/RU contact sheets and full-resolution renders, including the dense Russian reliability, data, runtime, CI/CD, Kubernetes and observability slides. Contact sheets:

- `docs/screenshots/aicc-portfolio/architecture-contact-sheet-en.png`
- `docs/screenshots/aicc-portfolio/architecture-contact-sheet-ru.png`

Website rendering, navigation, accessibility, responsive behavior and screenshot evidence are documented in `docs/AICC_PORTFOLIO_IMPLEMENTATION_REPORT.md`.
