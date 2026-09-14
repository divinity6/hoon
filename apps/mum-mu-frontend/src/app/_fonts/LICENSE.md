# 폰트 라이선스

| 폰트                | 파일                                                 | 라이선스                  | 출처                                      |
| ------------------- | ---------------------------------------------------- | ------------------------- | ----------------------------------------- |
| SUIT Variable       | `SUIT-Variable.latin.woff2` (pyftsubset 라틴 서브셋) | SIL Open Font License 1.1 | https://github.com/sun-typeface/SUIT      |
| Pretendard Variable | `public/fonts/pretendard/` (dynamic subset v1.3.9)   | SIL Open Font License 1.1 | https://github.com/orioncactus/pretendard |

두 폰트 모두 OFL 1.1 — 웹 임베딩·재배포 허용, 폰트 자체를 판매하는 것만 금지.

## 서브셋 재생성

```bash
pyftsubset SUIT-Variable.woff2 \
  --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20A9,U+20AC,U+2122,U+2190-2199,U+2212,U+2215,U+FEFF,U+FFFD" \
  --flavor=woff2 --layout-features='*' --output-file=SUIT-Variable.latin.woff2
```
