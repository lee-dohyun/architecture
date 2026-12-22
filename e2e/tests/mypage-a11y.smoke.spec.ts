import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { CUSTOMER_ACCOUNT, URLS } from './support/env';
import { horizontalOverflow, json, seriousViolations, VIEWPORTS } from './support/a11y';

/**
 * 마이페이지 접근성·모바일 넘침 검사(gateway#421). 로그인이 필요한 유일한 smoke 라 파일을 나눴다.
 *
 * 리포트가 공개 아티팩트이므로 로그인 쿠키·개인정보가 남지 않게 한다: trace·스크린샷을 끄고(직접 만든
 * 컨텍스트에도 걸린다 - 실측), 개인정보가 오는 응답은 전부 가짜로 바꾸고, 화면을 닫은 뒤에 판정한다.
 * 로그인은 게이트웨이를 통과하는 데만 쓴다.
 */
test.use({ trace: 'off', screenshot: 'off' });
test.skip(!CUSTOMER_ACCOUNT, 'E2E_CUSTOMER_EMAIL / E2E_CUSTOMER_PASSWORD 가 있을 때만 실행');

for (const { name, use } of VIEWPORTS) {
  test(`마이페이지 접근성·넘침 ${name}`, async ({ browser }) => {
    const context = await browser.newContext({ ...use, locale: 'ko-KR', reducedMotion: 'reduce' });
    let status = 0;
    let rendered = false;
    let overflow = -1;
    let violations: string[] = [];
    try {
      // 실패 메시지에 계정이 섞이지 않게 응답 코드만 남긴다.
      const login = await context.request
        .post(`${URLS.customer}/api/auth/login`, { data: { ...CUSTOMER_ACCOUNT, rememberMe: false } })
        .catch(() => null);
      status = login?.status() ?? 0;
      if (status === 200) {
        const page = await context.newPage();
        await mockMyPage(page);
        await page.goto(`${URLS.customer}/mypage`, { waitUntil: 'networkidle' });
        rendered = await page.getByText('mypage-check@example.com').isVisible();
        overflow = await horizontalOverflow(page);
        violations = await seriousViolations(page);
      }
    } finally {
      await context.close();
    }
    expect(status, '테스트 계정 로그인 응답').toBe(200);
    expect(rendered, '마이페이지가 그려졌다').toBe(true);
    expect(overflow, '페이지 가로 넘침(px)').toBeLessThanOrEqual(0);
    expect(violations, 'critical/serious 접근성 위반').toEqual([]);
  });
}

async function mockMyPage(page: Page) {
  // 뒤에 등록한 것이 먼저 잡힌다. 아래에 없는 API 는 빈 404 로 막아 실제 회원 정보가 화면에 오지 않게 한다.
  await page.route(/\/api\/(auth|orders|wishlists|cart)\b/, json(null, 404));
  await page.route('**/api/auth/me', json({ email: 'mypage-check@example.com', name: '홍길동', role: 'CUSTOMER' }));
  await page.route('**/api/auth/me/grade', json({
    code: 'BASIC', name: '일반', discountRate: 0, windowMonths: 6, amountToNextGrade: 300000,
    nextGrade: { code: 'SILVER', name: '실버', discountRate: 1, minSpendAmount: 300000 },
  }));
  await page.route('**/api/auth/notifications/unread-count', json({ count: 13 }));
  await page.route(/\/api\/orders\b/, json(
    ['PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'].map((status, i) => ({
      id: 100001 + i, status, totalPrice: 1234567, itemCount: 12, createdAt: '2026-12-01T01:00:00',
    })),
  ));
  await page.route('**/api/wishlists?*', json({
    content: [{ id: 1, productId: 1, productName: '아주 긴 상품명이 두 줄로 넘어가는지 보기 위한 한정판 세트' }], last: false,
  }));
}
