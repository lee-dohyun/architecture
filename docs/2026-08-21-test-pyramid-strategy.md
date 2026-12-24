# Test Pyramid 전략

## 배경

architecture#14(TDD 도입 및 Test Pyramid 전략 수립, 장기 개선)와 posselect-shell#26(통합 테스트 표준 —
Testcontainers 실DB 검증 체계)에서 도출. posselect #211(재고 차감 멱등성)에서 Mockito 단위 테스트 5건이
전부 통과했는데도 `readOnly` 트랜잭션 전파 버그를 놓쳐 배포 후 롤백한 사례가 계기 — 트랜잭션 전파·
멱등성·Flyway 마이그레이션·DB 제약은 단위 테스트만으로는 못 잡는 구조적 사각지대다.

## 계층 구조

```
    ▲  E2E (Playwright)              — 적게, 핵심 플로우(로그인→장바구니→주문 등)만
   ▲▲  Integration (Testcontainers)   — 서비스 경계 검증 (DB/Redis/MinIO 실제 컨테이너)
  ▲▲▲  Unit (Vitest / JUnit 5)        — 가장 많이, 도메인 로직/순수 함수
```

- **Unit**: 프론트엔드는 Vitest, 백엔드는 JUnit 5 + Mockito. 순수 로직(가격 계산, 소유권 검사, 포맷팅 등)과
  React 컴포넌트 단위. 가장 빠르고 가장 많아야 하는 계층.
- **Integration**: Testcontainers로 실제 Postgres(필요시 Redis)를 띄워 리포지토리·서비스 계층을 검증.
  트랜잭션 전파/롤백, 멱등성(같은 키 2회 호출 → 1회만 반영), Flyway 마이그레이션 적용, CHECK/유니크 제약
  동작 — 이 4가지가 posselect #211에서 실제로 놓쳤던 사각지대이며 Integration 계층의 필수 커버 대상이다.
  **이 계층은 단위 테스트로 대체될 수 없다** — `~/msa/AGENTS.md` §3 "트랜잭션 / 정합성" 참고.
- **E2E**: Playwright. 핵심 사용자 플로우(로그인, 장바구니 담기→주문, 관리자 상품 등록 등)만 적게 유지 —
  전체 화면을 E2E로 덮으려 하지 않는다. Storybook interaction test(컴포넌트 단위 상호작용)와는 계층이
  다르다 — Storybook은 Unit에 가깝고, 여기서 말하는 E2E는 실제 배포된 서비스 간 흐름이다.

## 저장소별 현황 (2026-12-24 기준, `origin/main` 실측)

| 저장소 | 테스트 파일 수 | Unit | Integration(Testcontainers) | 비고 |
|---|---:|---|---|---|
| `product.api` | 56 | ✅ | ✅ | Spring Boot 4.0.8 + Testcontainers Postgres |
| `auth.api` | 40 | ✅ | ✅ | Spring Boot 4.0.8 + Testcontainers Postgres |
| `order.api` | 30 | ✅ | ✅ | Spring Boot 4.0.8 + Testcontainers Postgres |
| `gateway` | 28 | ✅ | ✅ (Redis) | WebFlux StepVerifier + Testcontainers Redis 레이트리밋 |
| `admin.front` | 39 | ✅ | 해당 없음 | Vitest + Testing Library (Next.js BFF Route Handler 단위 테스트 포함) |
| `customer.front` | 23 | ✅ | 해당 없음 | Vitest + Testing Library |
| `product.front` | 23 | ✅ | 해당 없음 | Vitest + Testing Library |
| `store.front` | 20 | ✅ | 해당 없음 | Vitest + Testing Library |
| `partner.front` | 11 | ✅ | 해당 없음 | Vitest + Testing Library (Next.js BFF) |
| `posselect-ui` | 6 | ✅ | 해당 없음 | Vitest + Storybook |
| `posselect-shell` | 4 | ✅ | 해당 없음 | Vitest |
| `bulk-review` | 1 | 일부 | — | 신규 내부 서비스 |
| `tool.front` | 0 | — | 해당 없음 | 정적 도구 사이트 |

## E2E 현황 (2026-12-24 기준, `architecture#11`)

E2E 는 서비스별 저장소가 아니라 **서비스를 가로지르므로 `architecture/e2e/` 한 곳**에 둔다(Playwright, 실제 배포된 도메인 대상).
실행·규칙은 [`e2e/README.md`](../e2e/README.md).

| 플로우 | 프로젝트 | 상태 |
|---|---|---|
| 메인 렌더 / 목록·더보기·검색 / 상세(API↔화면 일치) / 비로그인 접근 제어 | `smoke`(읽기 전용, CI 매일 05:00 KST) | ✅ 야간 실패 시 `e2e-nightly` 이슈 자동 등록/종료(`architecture#43`) |
| 고객 핵심 화면 접근성(axe critical/serious 0건) · 가로 넘침(390px/1280px) | `smoke` (`a11y.smoke.spec.ts`, `mypage-a11y.smoke.spec.ts`) | ✅ `mypage-a11y` 는 `E2E_CUSTOMER_*` Secret 설정 시 실행 |
| 비로그인 장바구니 담기→삭제, 재고 불변 | `flow`(운영 쓰기, 수동·`E2E_ALLOW_WRITES=1`) | ✅ |
| 회원가입·로그인 전체 플로우 | — | ❌ 미도입 — SMS/이메일 OTP 우회 정책 확정 필요(`customer-test-account` Secret 은 구비됨) |
| 주문·결제 | — | ❌ 미도입 — 재고 차감·결제 부작용 원복 및 스테이징 정책 확정 필요 |
| 관리자 상품 등록 등 쓰기 플로우 | — | ❌ 미도입 — `staff-{member,order,partner,product}-test-account`·`partner-test-account` Secret 은 구비됐으나 쓰기 원복·스테이징 환경 미확정(`posselect-shell#22`) |

"E2E 에서 못 덮는 곳"을 숨기지 않는다: 로그인·주문·관리자 쓰기 플로우의 자동 검증은 아직 남아 있다(`architecture#11`).

## 원칙

- 커버리지는 리포트만 하고 게이트로 쓰지 않는다(`~/msa/AGENTS.md` §3 TDD 절, 2026-08-21 결정) — 수치 축적 후 임계값 도입 여부를 재검토한다.
- Integration 계층을 새로 만들 때는 `@ServiceConnection`(Spring Boot 4) + Testcontainers PostgreSQL(필요 시 Redis)을 기본으로 한다. 컨테이너를 매 테스트 클래스마다 새로 띄우면 느려지므로 가능하면 재사용 설정을 켠다.
- 고객용 프론트엔드(`store.front`/`customer.front`/`product.front`)는 대부분 백엔드 API를 호출하는 얇은 UI 계층이며, `admin.front`/`partner.front`는 Keycloak 토큰·업스트림 중계를 맡는 Next.js Route Handler BFF를 보유해 Vitest로 핸들러 단위 계약을 검증한다.
