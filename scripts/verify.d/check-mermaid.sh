#!/usr/bin/env bash
# data/*.json mermaid 다이어그램 무결성 검사 — verify.sh 단일 진입점 연동(gateway#419).
# 실체 스크립트는 .claude/hooks/check-mermaid.sh 하나만 유지한다.
set -uo pipefail
ROOT=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
exec bash "$ROOT/.claude/hooks/check-mermaid.sh"
