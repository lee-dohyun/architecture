import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { URLS } from './support/env';
import { fetchCatalog } from './support/catalog';
import { focusInDialog, horizontalOverflow, json, seriousViolations, VIEWPORTS } from './support/a11y';

/**
 * 고객 핵심 화면 6곳의 접근성·모바일 넘침 회귀 검사(gateway#421).
 * 마이페이지는 로그인이 필요해 mypage-a11y.smoke.spec.ts 에 따로 둔다.
 * 읽기 전용이다 — 내용이 있는 장바구니·로그인 실패는 API 응답을 브라우저에서 바꿔 만든다.
 */
async function open(page: Page, url: string) {
  await page.goto(url, { waitUntil: 'networkidle' });
}

async function expectAccessible(page: Page) {
  expect.soft(await horizontalOverflow(page), '페이지 가로 넘침(px)').toBeLessThanOrEqual(0);
  expect.soft(await seriousViolations(page), 'critical/serious 접근성 위반').toEqual([]);
}

/** Tab 을 여러 번 눌러도 초점이 모달 안에 머물고, Esc 로 닫힌다. */
async function expectModalKeyboard(page: Page) {
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 3; i += 1) {
    expect(await focusInDialog(page), `Tab ${i}회 뒤 초점이 모달 안에 있다`).toBe(true);
    await page.keyboard.press('Tab');
  }
  await page.keyboard.press('Shift+Tab');
  expect(await focusInDialog(page), 'Shift+Tab 뒤 초점이 모달 안에 있다').toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
}

for (const { name, use } of VIEWPORTS) {
  test.describe(`접근성·넘침 ${name}`, () => {
    test.use({ ...use, contextOptions: { reducedMotion: 'reduce' } });

    test('메인', async ({ page }) => {
      await open(page, URLS.home);
      await expect(page.getByRole('heading', { name: '베스트 상품' })).toBeVisible();
      await expectAccessible(page);
    });

    test('상품 목록과 가격 조건 오류', async ({ page }) => {
      await open(page, URLS.product);
      await expect(page.locator('a[href*="/products/"]').first()).toBeVisible();
      await page.getByLabel('최소 가격(원)').fill('abc');
      await page.getByRole('button', { name: '적용' }).click();
      await expect(page.getByLabel('최소 가격(원)')).toHaveAccessibleDescription('가격은 숫자로 입력해 주세요.');
      await expectAccessible(page);
    });

    test('상품 상세', async ({ page }) => {
      const [product] = await fetchCatalog(1);
      await open(page, `${URLS.product}/products/${product.id}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(product.name);
      await expectAccessible(page);
    });

    test('장바구니(빈 상태)', async ({ page }) => {
      await open(page, `${URLS.product}/cart`);
      await expect(page.getByText('장바구니가 비어 있습니다')).toBeVisible();
      await expectAccessible(page);
    });

    test('장바구니(상품 있음)', async ({ page }) => {
      const products = await fetchCatalog(2);
      const items = products.map((p, i) => ({
        variantId: i + 1, productId: p.id, name: p.name, price: 1234567, quantity: 2, thumbnailUrl: null,
      }));
      await page.route('**/api/cart', json({ items, totalPrice: 1234567 * 2 * items.length, shippingFee: 3000 }));
      await open(page, `${URLS.product}/cart`);
      await expect(page.getByLabel(`${items[0].name} 수량`)).toBeVisible();
      await expectAccessible(page);
    });

    test('로그인과 로그인 실패', async ({ page }) => {
      await page.route('**/api/auth/login', json({}, 401));
      await open(page, `${URLS.customer}/login`);
      await expectAccessible(page);
      await page.getByLabel('아이디').fill('nobody@example.com');
      await page.getByLabel('비밀번호').fill('wrong');
      await page.getByRole('button', { name: '로그인', exact: true }).click();
      await expect(page.getByLabel('비밀번호')).toHaveAccessibleDescription('이메일 또는 비밀번호가 올바르지 않습니다.');
      await expectAccessible(page);
    });

    test('회원가입과 약관 모달', async ({ page }) => {
      await open(page, `${URLS.customer}/signup`);
      await expectAccessible(page);
      await page.getByRole('button', { name: '보기' }).first().click();
      await expect(page.getByRole('dialog').getByRole('heading', { level: 3 }).first()).toBeVisible();
      await expectAccessible(page);
      await expectModalKeyboard(page);
    });

    test('헤더 전체 카테고리 모달', async ({ page }) => {
      await open(page, URLS.product);
      await page.getByRole('button', { name: '전체 카테고리' }).click();
      await expect(page.getByRole('dialog').getByRole('link').first()).toBeVisible();
      await expectAccessible(page);
      await expectModalKeyboard(page);
    });
  });
}
