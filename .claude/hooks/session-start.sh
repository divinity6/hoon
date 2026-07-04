#!/bin/bash
# SessionStart 훅
# 오늘 날짜의 세션 파일이 없으면 템플릿으로 생성하고,
# 세션 파일 내용을 additionalContext로 Claude 컨텍스트에 직접 주입한다.
# (systemMessage는 사용자에게만 보이므로 모델 전달용으로는 additionalContext 사용)

TODAY=$(date +%Y-%m-%d)
FILE="$CLAUDE_PROJECT_DIR/.claude/docs/sessions/$TODAY.md"

CREATED=false
if [ ! -f "$FILE" ]; then
  cat > "$FILE" << MDEOF
# $TODAY

## 작업 목표
-

## 완료
-

## 결정 사항
-

## 다음 세션
-
MDEOF
  CREATED=true
fi

CTX="오늘 세션 파일(.claude/docs/sessions/$TODAY.md) 내용:

$(cat "$FILE")

세션 규칙: 작업 목표가 비어 있으면 사용자에게 오늘 목표를 확인할 것. .claude/docs/roadmap.md를 함께 읽고 작업 목표를 브리핑한 후 진행할 것."

if [ "$CREATED" = true ]; then
  MSG="📋 오늘 세션 파일을 생성했습니다: .claude/docs/sessions/$TODAY.md"
else
  MSG="📋 오늘 세션 파일: .claude/docs/sessions/$TODAY.md"
fi

jq -n --arg ctx "$CTX" --arg msg "$MSG" \
  '{hookSpecificOutput: {hookEventName: "SessionStart", additionalContext: $ctx}, systemMessage: $msg}'
