# PosSelect / 클러스터 공개 문서 허브 (SSOT)

이 문서는 **어디에 무엇을 두는지** 한눈에 찾는 단일 인덱스다. 문서를 다른 저장소에 복제하지 않고 항상 원본(SSOT)을 링크한다.

## 1. 문서 배치 원칙 & 공개/비공개 경계

| 분류 | 원본 위치 (SSOT) | 공개 여부 | 비고 |
|---|---|---|---|
| **공통 개발·협업 규칙 (캐논)** | 호스트 `~/msa/AGENTS.md` / 공개 미러 [`gateway/docs/agents-canon.md`](https://github.com/lee-dohyun/gateway/blob/main/docs/agents-canon.md) | 공개 | 각 저장소 `AGENTS.md` 의 `<!-- canon:begin -->` 블록으로 동기화 |
| **클러스터 환경·운영 상세** | 호스트 `~/msa/CLAUDE.md`, `~/msa/README.md` | 호스트 전용 | 도메인 표, Helm/매니페스트 절차, 운영 체크리스트 |
| **전역 지식 (용어·ADR·인시던트·런북)** | [`gateway` Wiki](https://github.com/lee-dohyun/gateway/wiki) | 공개 | `Glossary`, `Architecture-Decision-Records`, `Cluster-Ops-Incidents-and-Gotchas`, `Alert-Runbooks` |
| **공통 작성 표준** | 본 저장소 `architecture/docs/` | 공개 | 주석 표준, 사용자 설명서 표준, 테스트 피라미드 전략 |
| **공개 가능 설계·ADR 원문** | 호스트 `~/msa/research/*.md` (+ `.html`) | 요약/링크만 공개 | 아래 §4 목록 참고 |
| **비공개 운영·보안 산출물** | 호스트 `~/msa/research/private/*.md` (권한 `0700`/`0600`) | **비공개 (절대 커밋 금지)** | 보안 감리 보고서, 시크릿 인벤토리/로테이션 절차, 상용화 감리(미조치 상세 포함 가능) — 매일 `velero-offsite-sync`가 `rclone crypt`로 암호화 백업 |
| **시크릿 실제 값** | 호스트 `~/msa/secrets/` (권한 `0700`/`0600`) | **비공개 (절대 커밋 금지)** | GitHub/Wiki 평문 커밋 금지 |
| **서비스별 사용자 설명서·특화 문서** | 각 저장소 `docs/` 및 `docs/user-guide/` | 공개 | 원본은 해당 저장소에서 관리(이동·복제 금지) |

---

## 2. 공통 표준 & 캐논 (`architecture/docs` · `gateway`)

- **공통 개발 규칙 캐논 (공개 미러)**: [`gateway/docs/agents-canon.md`](https://github.com/lee-dohyun/gateway/blob/main/docs/agents-canon.md)
- **코드 주석 표준 (JSDoc / JavaDoc)**: [`COMMENT_STANDARDS.md`](COMMENT_STANDARDS.md)
- **사용자 설명서 표준**: [`USER_GUIDE_STANDARD.md`](USER_GUIDE_STANDARD.md) — 설명서 원본은 각 저장소 `docs/user-guide/`에 둔다
- **Test Pyramid 전략 & 테스트 현황**: [`2026-08-21-test-pyramid-strategy.md`](2026-08-21-test-pyramid-strategy.md)
- **Playwright E2E 실행·규칙**: [`e2e/README.md`](../e2e/README.md)

---

## 3. GitHub Wiki (SSOT)

### `gateway` Wiki (클러스터 전역)
- [Home](https://github.com/lee-dohyun/gateway/wiki) — 전체 13개 저장소 위키 디렉터리
- [Glossary](https://github.com/lee-dohyun/gateway/wiki/Glossary) — enum 값·API 필드·DB 컬럼·i18n 키·UI 라벨의 단일 기준
- [Architecture-Decision-Records](https://github.com/lee-dohyun/gateway/wiki/Architecture-Decision-Records) — 클러스터 전역 ADR 요약
- [Cluster-Ops-Incidents-and-Gotchas](https://github.com/lee-dohyun/gateway/wiki/Cluster-Ops-Incidents-and-Gotchas) — 장애 이력, 인증서/프록시/CI/CD 함정
- [Alert-Runbooks](https://github.com/lee-dohyun/gateway/wiki/Alert-Runbooks) — Prometheus/Alertmanager 커스텀 알림 대응 절차 (`runbook_url` 연결 대상)
- [Routing-and-Auth-Architecture](https://github.com/lee-dohyun/gateway/wiki/Routing-and-Auth-Architecture) — 게이트웨이 라우팅 테이블, JWT 검증, 화이트리스트, 레이트리밋
- [Local-Development-and-Deployment](https://github.com/lee-dohyun/gateway/wiki/Local-Development-and-Deployment) — 로컬 실행, 테스트, CI/CD·Trivy 게이트

### `order.api` Wiki (도메인 심화)
- [order.api Wiki Home](https://github.com/lee-dohyun/order.api/wiki) — API 레퍼런스, 도메인/DB 스키마, 재고 차감 트랜잭션 전파 함정

---

## 4. 공개 가능 리서치 · ADR 인덱스 (`~/msa/research/`)

> 원문은 호스트 `~/msa/research/`에 보관하며, 여기서는 주제와 추적 GitHub 이슈만 색인한다. 비공개 운영·보안 산출물(`~/msa/research/private/`)의 상세 내용은 공개 문서에 적지 않는다.

| 날짜 | 파일 | 주제 | 추적 이슈 |
|---|---|---|---|
| 2026-08-21 | `2026-08-21-seller-onboarding.md` | 판매자 입점 · 상품 등록 절차 및 데이터 모델 | [gateway#212](https://github.com/lee-dohyun/gateway/issues/212) |
| 2026-08-25 | `2026-08-25-visitor-logging-and-bot-policy.md` | 방문자 로그 상세화 및 봇 대응 정책 | [gateway#250](https://github.com/lee-dohyun/gateway/issues/250) |
| 2026-08-25 | `2026-08-25-event-driven-architecture.md` | Event-Driven Architecture 도입 검토 (`#49`가 Outbox로 구체화) | [architecture#2](https://github.com/lee-dohyun/architecture/issues/2) |
| 2026-08-25 | `2026-08-25-gitops-cicd-pipeline.md` | GitOps CI/CD 파이프라인 검토 (단일 노드 유예) | [architecture#3](https://github.com/lee-dohyun/architecture/issues/3) |
| 2026-08-25 | `2026-08-25-api-contract-testing.md` | API Contract Testing 도입 검토 | [architecture#4](https://github.com/lee-dohyun/architecture/issues/4) |
| 2026-08-25 | `2026-08-25-feature-flag-system.md` | Feature Flag 시스템 도입 검토 | [architecture#5](https://github.com/lee-dohyun/architecture/issues/5) |
| 2026-08-25 | `2026-08-25-redis-caching-strategy.md` | Redis 캐싱 전략 고도화 검토 | [architecture#6](https://github.com/lee-dohyun/architecture/issues/6) |
| 2026-08-29 | `2026-08-29-supplier-intake-procedure.md` | 공급사(판매자) 입점 접수 절차 | [gateway#212](https://github.com/lee-dohyun/gateway/issues/212) |
| 2026-12-17 | `2026-12-17-load-test-capacity-baseline.md` | 부하 테스트 및 용량 기준선 | [gateway#407](https://github.com/lee-dohyun/gateway/issues/407) |
| 2026-12-18 | `2026-12-18-smtp-relay-comparison.md` | 외부 SMTP 릴레이 비교 검토 | [gateway#358](https://github.com/lee-dohyun/gateway/issues/358) |
| 2026-12-22 | `2026-12-22-ai-agent-observability-baseline.md` | AI 에이전트 관측성 실측 기준선 | [architecture#10](https://github.com/lee-dohyun/architecture/issues/10) |
| 2026-12-22 | `2026-12-22-naver-search-shopping-ep.md` | 네이버 서치어드바이저 · 쇼핑 EP 3.0 · 다음 검색 연동 검토 | [architecture#40](https://github.com/lee-dohyun/architecture/issues/40) |
| 2026-12-22 | `2026-12-22-ui-test-management-plan.md` | 화면 테스트와 결과 관리 도입 계획 | [architecture#11](https://github.com/lee-dohyun/architecture/issues/11) |
| 2026-12-22 | `2026-12-22-dr-rpo-rto-plan.md` | 재해복구(DR) RPO/RTO 계획 및 복구 리허설 실측 | [posselect-shell#21](https://github.com/lee-dohyun/posselect-shell/issues/21) |
| 2026-12-22 | `2026-12-22-backend-shared-security-audit-module.md` | 백엔드 공통 인증·감사 모듈화 검토 (안 C 채택) | [architecture#46](https://github.com/lee-dohyun/architecture/issues/46) |
| 2026-12-22 | `2026-12-22-single-domain-storefront-routing.md` | 고객 쇼핑 여정 단일 도메인 경로 통합 검토 (안 B-2 채택) | [architecture#47](https://github.com/lee-dohyun/architecture/issues/47) |
| 2026-12-22 | `2026-12-22-cloudflare-edge-tunnel-review.md` | Cloudflare 앞단(Tunnel·CDN·WAF) 전환 검토 (장기 안 C, 단기 유예) | [architecture#48](https://github.com/lee-dohyun/architecture/issues/48) |
| 2026-12-22 | `2026-12-22-transactional-outbox-design.md` | 결제 확정 이후 Transactional Outbox 패턴 도입 검토 (안 B 채택) | [architecture#49](https://github.com/lee-dohyun/architecture/issues/49) |

---

## 5. 저장소별 문서 맵 (`origin/main` 기준, 2026-12-24)

| 저장소 | README / 지침 | 주요 `docs/` 및 `docs/user-guide/` |
|---|---|---|
| `gateway` | [README](https://github.com/lee-dohyun/gateway/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/gateway/blob/main/AGENTS.md) | [`docs/`](https://github.com/lee-dohyun/gateway/tree/main/docs) (`agents-canon.md`, `COMMENT_STANDARDS.md`) |
| `auth.api` | [README](https://github.com/lee-dohyun/auth.api/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/auth.api/blob/main/AGENTS.md) | [`docs/`](https://github.com/lee-dohyun/auth.api/tree/main/docs) (`COMMENT_STANDARDS.md`) |
| `product.api` | [README](https://github.com/lee-dohyun/product.api/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/product.api/blob/main/AGENTS.md) | [`docs/`](https://github.com/lee-dohyun/product.api/tree/main/docs) (`COMMENT_STANDARDS.md`) |
| `order.api` | [README](https://github.com/lee-dohyun/order.api/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/order.api/blob/main/AGENTS.md) | [`docs/`](https://github.com/lee-dohyun/order.api/tree/main/docs) (`COMMENT_STANDARDS.md`) |
| `store.front` | [README](https://github.com/lee-dohyun/store.front/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/store.front/blob/main/AGENTS.md) | [`docs/user-guide/`](https://github.com/lee-dohyun/store.front/tree/main/docs/user-guide) (`browse-main-page.md`) |
| `customer.front` | [README](https://github.com/lee-dohyun/customer.front/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/customer.front/blob/main/AGENTS.md) | [`docs/`](https://github.com/lee-dohyun/customer.front/tree/main/docs) (`2026-08-01-email-verification.md`), [`user-guide/`](https://github.com/lee-dohyun/customer.front/tree/main/docs/user-guide) (6편) |
| `product.front` | [README](https://github.com/lee-dohyun/product.front/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/product.front/blob/main/AGENTS.md) | [`docs/user-guide/`](https://github.com/lee-dohyun/product.front/tree/main/docs/user-guide) (3편) |
| `admin.front` | [README](https://github.com/lee-dohyun/admin.front/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/admin.front/blob/main/AGENTS.md) | [`docs/user-guide/`](https://github.com/lee-dohyun/admin.front/tree/main/docs/user-guide) (11편) |
| `partner.front` | [README](https://github.com/lee-dohyun/partner.front/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/partner.front/blob/main/AGENTS.md) | [`docs/user-guide/`](https://github.com/lee-dohyun/partner.front/tree/main/docs/user-guide) (`product-registration.md`) |
| `tool.front` | [README](https://github.com/lee-dohyun/tool.front/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/tool.front/blob/main/AGENTS.md) | — |
| `posselect-ui` | [README](https://github.com/lee-dohyun/posselect-ui/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/posselect-ui/blob/main/AGENTS.md) | [`docs/`](https://github.com/lee-dohyun/posselect-ui/tree/main/docs) (`image-cdn-policy.md`, `COMMENT_STANDARDS.md`) |
| `posselect-shell` | [README](https://github.com/lee-dohyun/posselect-shell/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/posselect-shell/blob/main/AGENTS.md) | [`docs/user-guide/`](https://github.com/lee-dohyun/posselect-shell/tree/main/docs/user-guide) (`notifications.md`) |
| `architecture` | [README](https://github.com/lee-dohyun/architecture/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/architecture/blob/main/AGENTS.md) | 본 문서(`docs/README.md`), 공통 표준 2종, Test Pyramid 전략, [`e2e/README.md`](../e2e/README.md) |
| `bulk-review` | [README](https://github.com/lee-dohyun/bulk-review/blob/main/README.md) · [AGENTS](https://github.com/lee-dohyun/bulk-review/blob/main/AGENTS.md) | [`docs/PLAN.md`](https://github.com/lee-dohyun/bulk-review/blob/main/docs/PLAN.md) |

---

## 6. 문서 작성·유지 규칙

- 세부 작업/설계 문서를 이 폴더에 추가할 때의 파일명 컨벤션: `YYYY-MM-DD-주제.md` (예: `2026-08-21-test-pyramid-strategy.md`)
- 한두 줄짜리 변경은 별도 문서 대신 커밋 메시지나 PR 설명으로 남긴다
- Wiki 링크 무결성과 오래된 문서 점검: 호스트에서 `~/msa/scripts/wiki-lint.sh` 실행
