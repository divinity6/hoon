#!/bin/bash
# PostToolUse(Write|Edit) 훅
# 수정된 TS/JS 파일을 Prettier로 포맷하고, 해당 파일 위치에서 flat config를
# 찾을 수 있는 경우에만 그 파일 하나를 ESLint로 검사한다.
# ESLint 실패 시 stderr + exit 2 → 결과가 Claude에게 피드백으로 전달된다.

f=$(jq -r '.tool_input.file_path // empty')

case "$f" in
  *.ts | *.tsx | *.js | *.jsx | *.mjs | *.mts) ;;
  *) exit 0 ;;
esac

if [ ! -f "$f" ]; then
  exit 0
fi

BIN="$CLAUDE_PROJECT_DIR/node_modules/.bin"

"$BIN/prettier" --write "$f" > /dev/null 2>&1 || true

# 파일 디렉토리에서 프로젝트 루트까지 올라가며 flat config 탐색
# (현재 flat config는 apps/mum-mu-frontend 에만 존재 — 없는 패키지는 검사 생략)
dir=$(dirname "$f")
config=""
while [ -n "$dir" ] && [ "$dir" != "/" ]; do
  for c in eslint.config.mjs eslint.config.js eslint.config.ts; do
    if [ -f "$dir/$c" ]; then
      config="$dir/$c"
      break 2
    fi
  done
  if [ "$dir" = "$CLAUDE_PROJECT_DIR" ]; then
    break
  fi
  dir=$(dirname "$dir")
done

if [ -z "$config" ]; then
  exit 0
fi

# ESLint v9는 cwd 기준으로 config를 찾으므로 config 위치에서 실행
out=$(cd "$dir" && "$BIN/eslint" "$f" 2>&1)
if [ $? -ne 0 ]; then
  {
    echo "ESLint 검사 실패: $f"
    echo "$out"
  } >&2
  exit 2
fi

exit 0
