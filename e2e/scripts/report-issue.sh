#!/usr/bin/env bash
# 야간 E2E 결과를 이슈 1건으로 관리한다(architecture#43).
#   실패: 열린 이슈가 있으면 코멘트로 누적, 없으면 생성 / 성공: 열린 이슈가 있으면 닫는다.
# 입력(env): RESULT(success|failure|cancelled), FAILED_TESTS, RUN_URL, GH_REPO, GH_TOKEN
set -euo pipefail

LABEL="e2e-nightly"
: "${RESULT:?}" "${RUN_URL:?}" "${GH_REPO:?}"

open_issue=$(gh api "repos/$GH_REPO/issues?state=open&labels=$LABEL&per_page=1" --jq '.[0].number // empty')
now=$(TZ=Asia/Seoul date '+%Y-%m-%d %H:%M KST')

if [ "$RESULT" = "success" ]; then
  if [ -n "$open_issue" ]; then
    gh issue comment "$open_issue" --body "✅ $now 통과. 자동으로 닫는다. $RUN_URL"
    gh issue close "$open_issue"
  fi
  exit 0
fi

body=$(printf '❌ %s 실패(%s)\n\n%s\n\n실행 기록과 화면 캡처: %s' "$now" "$RESULT" \
  "${FAILED_TESTS:-테스트 결과 파일이 없다. 테스트 시작 전 단계에서 실패했을 수 있다.}" "$RUN_URL")

if [ -n "$open_issue" ]; then
  gh issue comment "$open_issue" --body "$body"
else
  gh label create "$LABEL" --description "야간 E2E 자동 등록" --color B60205 --force
  gh issue create --title "[E2E] 야간 테스트 실패" --label "$LABEL" --body "$body

---
같은 이슈에 이후 실패가 누적되고, 다시 통과하면 자동으로 닫힌다. 원인을 고치지 않고 손으로 닫지 말 것."
fi
