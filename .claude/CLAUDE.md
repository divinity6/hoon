# CLAUDE.md — 모노레포 프로젝트 컨텍스트

## 프로젝트 개요
pnpm + Turborepo 기반 모노레포 프로젝트.
서비스 도메인: https://mum-mu.com

## 패키지 네이밍 규칙
- 모든 패키지명은 `@hoon/` 스코프 접두사 필수
- 예) `@hoon/mum-mu-frontend`, `@hoon/mum-mu-image-origin-response`

## 패키지 구조
```
apps/mum-mu-frontend → @hoon/mum-mu-frontend (포트폴리오 프론트엔드)
apps/mum-mu-cdn      → @hoon/mum-mu-cdn (Lambda@Edge 이미지 CDN, cdn.mum-mu.com)
packages/ui       → @hoon/ui (공유 React 컴포넌트, shadcn 스타일)
packages/utils    → @hoon/utils (cn, formatDate 등 순수 TS 유틸)
packages/config   → @hoon/config (tsconfig, eslint, tailwind CSS 공유)
packages/aws      → @hoon/aws (AWS SDK 유틸 - CloudFront invalidation, S3 Presigned URL 등)
design-assets/           → 디자인 원본 (포트폴리오 PDF 렌더·추출 로고, 브랜드 제작물 — 코드 아님, 빌드 제외; design-assets/README.md)
samples/          → 실데이터 샘플 (타임라인 recording 실파일, git 제외; samples/README.md)
```

## 커밋 컨벤션
```
[카테고리][범위] 내용
예) [feat][ui] Button 컴포넌트 추가
    [fix][web] 레이아웃 패딩 수정
    [chore][config] tsconfig 설정 업데이트
```
- **커밋 단위는 주제** (2026-09-14 결정) — 한 주제의 코드와 그에 딸린 문서·세션 기록은 한 커밋. 기능마다 코드 커밋·문서 커밋을 번갈아 만들지 않는다
- 세션 중 잘게 쌓인 커밋은 **push 전에 주제별로 묶는다** — 대화형 rebase는 쓸 수 없으므로 `origin/main`에서 브랜치를 따 그룹별 `git cherry-pick -n A^..B` + 새 메시지로 커밋하고, 정리 전후 `git diff`가 비어 있는지 확인한 뒤 main을 옮긴다. 원본은 `backup/` 브랜치로 남긴다
- 커밋 본문에 결정 이유와 검증 내용을 적는다 (케이스 스터디의 근거가 됨)

## 앱 추가 시 체크리스트
- `apps/<앱명>/` 생성
- `.github/workflows/deploy-<앱명>.yml` 추가 (`<앱명>/v*` 태그 트리거)
- `apps/<앱명>/.claude/CLAUDE.md` 작성
- `apps/<앱명>/.claude/docs/stack.md` 작성
- `apps/<앱명>/.claude/docs/infra.md` 작성
- Dockerfile 작성 — `turbo prune <패키지명> --docker` 패턴 사용 (mum-mu-frontend Dockerfile 참고, packages 복사 라인 수동 관리 불필요)
- 루트 `.claude/CLAUDE.md`의 패키지 구조 / 앱·패키지별 문서 목차 표 갱신

## 명령어 안내 규칙
- 사용자에게 실행할 명령어를 알려줄 때는 `/Users/hoon/web/portfolio/hoon/tmp_cmd.sh` 에 작성할 것
- 명령어 실행이 완료되면 해당 라인은 지워서 다음 명령어만 남길 것
- `tmp_cmd.sh` 는 git에 커밋하지 않음 (`.gitignore` 처리)

## 커맨드 공통 폴백 규칙
- 어떤 단계든 2회 연속 실패 시 즉시 중단, 전체 에러 요약 보고
- 사용자 확인 없이 임의로 재시도 금지
- 실패 원인을 규칙 기반으로 먼저 분류하고, 판단이 필요한 경우에만 사용자에게 보고

## 코드 작성 규칙
- TypeScript `any` 사용 금지
- 답변은 항상 한국어로
- 세부 규칙은 [.claude/docs/conventions.md](.claude/docs/conventions.md) 참고

## 하네스 구성
- `.claude/settings.json` — 공유 설정 (훅 + 프로젝트 공통 권한, git 커밋 대상)
- `.claude/settings.local.json` — 개인 설정 (SSH/로컬 경로 권한 등, gitignore 대상)
- `.claude/hooks/` — 훅 스크립트
  - `guard-deploy.sh` (PreToolUse) — git push/변경성 aws/ssh·scp/docker push 명령에 사용자 확인 강제
  - `format-and-lint.sh` (PostToolUse) — 수정 파일 Prettier 포맷 + 파일 단위 ESLint 피드백
  - `session-start.sh` (SessionStart) — 세션 파일 생성 + 내용 컨텍스트 주입
- `.claude/skills/<이름>/SKILL.md` — 스킬 (deploy, new-app, new-package, stage, doc-update)

## 작업 규칙
- 세션 시작 시 `.claude/docs/sessions/오늘날짜.md` + `roadmap.md` 읽고 작업 목표 브리핑 후 진행
- `apps/` 또는 `packages/` 작업 전 해당 디렉토리의 `.claude/CLAUDE.md` 먼저 읽을 것
- `.claude/CLAUDE.md`에 문서 링크가 있으면 관련 `.claude/docs/*.md`도 함께 읽을 것
- AWS/인프라 작업 전 `.claude/docs/infra.md` 먼저 읽을 것
- 배포 관련 작업 전 `.claude/docs/infra.md` + `.github/workflows/deploy-<앱명>.yml` 확인
- 배포 전 Docker 빌드 + 컨테이너 실행 확인 후 진행 (`docker build` → `docker run` → 접속 확인)
- 코드 파악 요청 시 관련 패키지/인프라 문서부터 확인 후 진행
- 패키지명/디렉토리 변경 시 `pnpm install` + `pnpm build` 실행하여 검증 후 커밋
- 모든 인프라/아키텍처 결정 시 대규모 트래픽 상황을 먼저 고려할 것
- "포트폴리오라 불필요하다", "지금은 필요없다" 같은 임의 판단 금지 — 반드시 선택지를 제시하고 확인받을 것

## 문서 목차

| 문서 | 설명 |
|------|------|
| [.claude/docs/stack.md](.claude/docs/stack.md) | 공통 기술 스택, 코드 품질 도구, 앱별 스택 링크 |
| [.claude/docs/conventions.md](.claude/docs/conventions.md) | 컴포넌트/유틸 추가 방법, 스타일링 규칙, 코드 작성 규칙 |
| [.claude/docs/infra.md](.claude/docs/infra.md) | AWS 구조, EC2 구성, 브랜치 전략, 배포 파이프라인 |
| [.claude/docs/decisions.md](.claude/docs/decisions.md) | 추후 검토가 필요한 미결정 사항 목록 |
| [.claude/docs/roadmap.md](.claude/docs/roadmap.md) | 프로젝트 로드맵 (핵심 목표, 완료/예정/폐지 항목, 케이스 스터디 후보) — 세션 기록과 함께 **로컬 전용, git 제외** (2026-12-15, 공개 리포 전환) |

### 앱/패키지별 문서

| | 문서 |
|--------|------|
| @hoon/mum-mu-frontend | [apps/mum-mu-frontend/.claude/CLAUDE.md](../apps/mum-mu-frontend/.claude/CLAUDE.md) |
| @hoon/mum-mu-cdn | [apps/mum-mu-cdn/.claude/CLAUDE.md](../apps/mum-mu-cdn/.claude/CLAUDE.md) |
| @hoon/ui | [packages/ui/.claude/CLAUDE.md](../packages/ui/.claude/CLAUDE.md) |
| @hoon/utils | [packages/utils/.claude/CLAUDE.md](../packages/utils/.claude/CLAUDE.md) |
| @hoon/config | [packages/config/.claude/CLAUDE.md](../packages/config/.claude/CLAUDE.md) |
| @hoon/aws | [packages/aws/.claude/CLAUDE.md](../packages/aws/.claude/CLAUDE.md) |
