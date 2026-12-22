#!/usr/bin/env bash
# data/{ko,en,ja,zh}.json 키 정합성 검사 — verify.sh 단일 진입점 연동(gateway#419).
# 실체 스크립트는 .claude/hooks/check-i18n-keys.sh 하나만 유지한다.
set -uo pipefail
ROOT=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
exec bash "$ROOT/.claude/hooks/check-i18n-keys.sh"
