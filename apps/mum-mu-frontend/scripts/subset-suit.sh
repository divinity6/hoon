#!/usr/bin/env bash
# SUIT 가변 폰트를 라틴·숫자·기호 서브셋으로 줄인다 (src/app/_fonts/SUIT-Variable.latin.woff2).
# 사용법: scripts/subset-suit.sh <SUIT-Variable.woff2 원본 경로>
#   원본: https://github.com/sun-typeface/SUIT (fonts/variable/woff2/SUIT-Variable.woff2, OFL)
#   필요: pyftsubset (pip install fonttools brotli — 가상환경 권장)
# 범위 기준: 2026-08-30 서브셋과 동일하되 화살표 블록(U+2190-2199)만 제외 (2026-09-14) —
#   SUIT는 → 를 꺾쇠 모양으로 디자인해 "7장 → 99장"이 "7장 > 99장"으로 읽힘. 제외하면 Pretendard의 화살표로 넘어간다.
set -euo pipefail
SRC="${1:?SUIT-Variable.woff2 원본 경로}"
OUT="$(dirname "$0")/../src/app/_fonts/SUIT-Variable.latin.woff2"
UNICODES="U+0020-007E,U+00A0,U+00A5,U+00A9,U+00AD-00AE,U+00B0-00B3,U+00B6-00B7,U+00B9,U+00D7,U+00F7,U+2015,U+2018-2019,U+201C-201D,U+2025-2026,U+2032-2033,U+203B,U+2074,U+20A9,U+20AC,U+2122"
pyftsubset "$SRC" --unicodes="$UNICODES" --flavor=woff2 --layout-features='*' --output-file="$OUT"
ls -la "$OUT"
