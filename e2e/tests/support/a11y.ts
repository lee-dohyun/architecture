import { AxeBuilder } from '@axe-core/playwright';
import type { Page, Route } from '@playwright/test';

export const VIEWPORTS = [
  { name: '390px', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  { name: '1280px', use: { viewport: { width: 1280, height: 800 } } },
];

/** API 응답을 가짜 JSON 으로 바꾸는 route 핸들러. */
export const json = (body: unknown, status = 200) => (route: Route) =>
  route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

/** 완료 기준(gateway#421): WCAG 2.1 AA. 2.2 AA 태그는 터치 타깃 24px(target-size) 때문에 넣는다. */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/**
 * critical/serious 접근성 위반을 "규칙 @ 위치" 문자열로 돌려준다.
 * 리포트가 공개 아티팩트라 화면 HTML·글자는 담지 않는다(로그인 화면에도 쓰인다).
 */
export async function seriousViolations(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  return violations
    .filter((v) => v.impact === 'critical' || v.impact === 'serious')
    .flatMap((v) => v.nodes.map((n) => `${v.id} @ ${n.target.flat().join(' ')}`));
}

/** 페이지 자체가 가로로 넘치는 px. 자기 안에서 스크롤하는 영역(표·카테고리 줄)은 세지 않는다. */
export async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => {
    const root = document.documentElement;
    return Math.max(root.scrollWidth, document.body.scrollWidth) - root.clientWidth;
  });
}

/** 초점이 열린 모달 안에 있는가. 헤더 모달은 Shadow DOM 안이라 안쪽까지 내려가서 본다. */
export async function focusInDialog(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    return Boolean(active?.closest('[role="dialog"]'));
  });
}
