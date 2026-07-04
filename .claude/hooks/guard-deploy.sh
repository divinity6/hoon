#!/bin/bash
# PreToolUse(Bash) 훅
# 배포/인프라 변경 성격의 명령은 권한 allow 목록과 무관하게 사용자 확인(ask)을 강제한다.
# (CLAUDE.md 규칙: 코드 배포/AWS 변경은 반드시 사용자 확인 후 진행)
# 매칭되지 않으면 아무 출력 없이 종료 → 기본 권한 흐름 유지.

cmd=$(jq -r '.tool_input.command // empty')

if [ -z "$cmd" ]; then
  exit 0
fi

reason=""

# git push — release 브랜치 push는 배포 파이프라인 트리거
if echo "$cmd" | grep -qE '(^|[;&|]\s*)git\s+(-C\s+\S+\s+)?push\b'; then
  reason="git push는 배포 트리거가 될 수 있습니다"
# 변경성 aws CLI (get/list/describe 등 읽기 명령은 통과)
elif echo "$cmd" | grep -qE '\baws\s+\S+\s+(create|update|delete|put|attach|detach|publish|invalidat|associate|disassociate|tag|untag|modify|enable|disable|register|deregister|terminate|reboot|start|stop|run|deploy|restore|rotate|add|remove)[a-z-]*\b'; then
  reason="AWS 리소스 변경 명령입니다"
# aws s3 쓰기 명령
elif echo "$cmd" | grep -qE '\baws\s+s3\s+(cp|mv|rm|sync)\b'; then
  reason="S3 쓰기 명령입니다"
# 컨테이너 이미지 push
elif echo "$cmd" | grep -qE '\bdocker\s+push\b'; then
  reason="컨테이너 이미지 push 명령입니다"
# 원격 서버 접속/파일 전송 (EC2 운영 서버 변경 가능)
elif echo "$cmd" | grep -qE '(^|[;&|]\s*)(ssh|scp)(\s|$)'; then
  reason="원격 서버(EC2) 접속/전송 명령입니다"
# GitHub Actions 수동 트리거
elif echo "$cmd" | grep -qE '\bgh\s+workflow\s+run\b'; then
  reason="GitHub Actions 워크플로 수동 실행입니다"
fi

if [ -z "$reason" ]; then
  exit 0
fi

jq -n --arg reason "배포/인프라 변경 가드: $reason. 사용자 확인 후 진행하세요 (CLAUDE.md 규칙)." \
  '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: $reason}}'
