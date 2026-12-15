# design-assets/ — 디자인 원본

코드가 아닌 **디자인 참고 자료** 보관소. 앱 빌드·Docker 컨텍스트에서 제외된다 (`.dockerignore`), `apps/` 밖이라 turbo prune 대상도 아니다.
테스트용 실데이터는 [samples/](../samples/README.md)에 따로 둔다.

```
design-assets/
├── portfolio-2025/              → 2025 포트폴리오 PDF (Illustrator, 26쪽) — 사이트 디자인 시스템의 출처
│   ├── portfolio_ref.pdf        → 원본 77MB (git 제외 — 아래 "대용량 파일")
│   ├── pages/p-01..26.jpg       → 페이지 렌더(60dpi, 열람용) — PDF 없이도 분위기와 레이아웃 확인 가능. p-03, p-26은 연락처 줄을 가린 판(리포 공개 전환, 2026-12-15)
│   └── extracted/               → PDF에서 추출한 K 마크(벡터 svg, png)·3D K(래스터 알파 복원 png)
└── brand/                       → 현재 브랜드(mummu) 제작물
    ├── m-mark.svg               → M 마크 최종 벡터 (코드 정본은 apps/mum-mu-frontend/src/app/_constants/brandMark.ts)
    ├── m-mark-compare*.png      → M 마크 결정 과정 비교안 (3안 → A 변형 4안 → 하단 홈 4안 → 홈 크기 3안)
    └── m-3d.png                 → Three.js 씬 헤드리스 캡처 원본 (사이트 폴백 `apps/mum-mu-frontend/src/app/_assets/m-3d.webp`의 소스)
```

## 대용량 파일 (git 제외)
`portfolio_ref.pdf`(77MB)는 `.gitignore`로 제외 — GitHub 권고 50MB를 넘고, 이력에 한 번 들어가면 clone 크기를 영구히 키운다. 페이지 렌더·추출물로 대부분 대체 가능하며, 다른 머신에서 원본이 필요하면 같은 경로에 복사한다. 공유가 필요해지면 git LFS 또는 S3 보관으로 전환 (decisions.md).

## 관련 문서
- 디자인 시스템: [apps/mum-mu-frontend/.claude/docs/design.md](../apps/mum-mu-frontend/.claude/docs/design.md)
