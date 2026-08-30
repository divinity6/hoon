# samples/ — 실데이터 샘플

도구 페이지를 **실제 파일로 돌려볼 때** 쓰는 데이터. e2e의 `apps/mum-mu-frontend/e2e/fixtures/`(작은 합성 데이터, 커밋)와 달리 실제 크기의 원본이라 git에서 제외한다. 앱 빌드·Docker 컨텍스트에서도 제외 (`.dockerignore`) — `apps/` 안에 두면 turbo prune이 앱 폴더째 복사해 빌드 컨텍스트가 150MB 커진다.

```
samples/
└── timeline-recordings/                 → /perf/timeline 실파일 검증용 Safari Web Inspector 타임라인 export
    ├── fo.dev.e-pic.kr-recording.json   → 45MB
    └── fo.dev.e-pic.kr-recording_2.json → 107MB (JS 힙 26.0MB·CPU 피크 320.7% 등 검증 기준값의 출처)
```

## git 제외
`*.json`은 `.gitignore` — 107MB는 GitHub 단일 파일 한도(100MB) 초과. 다른 머신에서는 같은 경로에 복사한다. 공유가 필요해지면 git LFS 또는 S3 보관으로 전환 (decisions.md).

## 관련 문서
- 타임라인 도구: [.claude/docs/roadmap.md](../.claude/docs/roadmap.md) Safari 타임라인 항목
