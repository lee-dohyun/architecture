// test-results/junit.xml 에서 실패한 테스트 이름만 Markdown 목록으로 출력한다. 파일이 없으면 아무것도 출력하지 않는다.
import { existsSync, readFileSync } from 'node:fs';

const file = process.argv[2] ?? 'test-results/junit.xml';
if (existsSync(file)) {
  const decode = (s) =>
    s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
  const cases = readFileSync(file, 'utf8').matchAll(/<testcase name="([^"]*)" classname="([^"]*)"[^>]*?(?:\/>|>([\s\S]*?)<\/testcase>)/g);
  for (const [, name, suite, inner = ''] of cases) {
    if (/<(failure|error)\b/.test(inner)) console.log(`- \`${decode(suite)}\` ${decode(name)}`);
  }
}
