# CLAUDE.md — 모노레포 프로젝트 컨텍스트

## 프로젝트 개요
pnpm + Turborepo 기반 모노레포 프로젝트. Next.js 16 App Router + TypeScript + Tailwind CSS v4.
서비스 도메인: https://mum-mu.com

## 패키지 구조
```
apps/mum-mu-frontend → @hoon/mum-mu-frontend (Next.js 16, React 19)
packages/ui       → @hoon/ui (공유 React 컴포넌트, shadcn 스타일)
packages/utils    → @hoon/utils (cn, formatDate 등 순수 TS 유틸)
packages/config   → @hoon/config (tsconfig, eslint, tailwind CSS 공유)
packages/aws      → @hoon/aws (AWS SDK 유틸 - CloudFront invalidation 등)
```

## 커밋 컨벤션
```
[카테고리][범위] 내용
예) [feat][ui] Button 컴포넌트 추가
    [fix][web] 레이아웃 패딩 수정
    [chore][config] tsconfig 설정 업데이트
```

## 앱 추가 시 체크리스트
- `apps/<앱명>/` 생성
- `.github/workflows/deploy-<앱명>.yml` 추가 (`release/<앱명>/**` 트리거)
- `apps/<앱명>/.claude/CLAUDE.md` 작성
- Dockerfile에 필요한 packages 복사 라인 추가

## 코드 작성 규칙
- TypeScript `any` 사용 금지
- 답변은 항상 한국어로

## 작업 규칙
- 특정 패키지 작업 전 해당 패키지의 `.claude/CLAUDE.md` 먼저 읽을 것
- AWS/인프라 작업 전 `.claude/docs/infra.md` 먼저 읽을 것
- 배포 관련 작업 전 `.claude/docs/infra.md` + `.github/workflows/deploy-<앱명>.yml` 확인
- 배포 전 Docker 빌드 + 컨테이너 실행 확인 후 진행 (`docker build` → `docker run` → 접속 확인)
- 코드 파악 요청 시 관련 패키지/인프라 문서부터 확인 후 진행
- 패키지명/디렉토리 변경 시 `pnpm install` + `pnpm build` 실행하여 검증 후 커밋

## 문서 목차

| 문서 | 설명 |
|------|------|
| [.claude/docs/stack.md](.claude/docs/stack.md) | 기술 스택, 버전 고정 이유, Tailwind/tsconfig 주의사항 |
| [.claude/docs/conventions.md](.claude/docs/conventions.md) | 컴포넌트/유틸 추가 방법, 스타일링 규칙 |
| [.claude/docs/infra.md](.claude/docs/infra.md) | AWS 구조, EC2 구성, 브랜치 전략, 배포 파이프라인 |
| [.claude/docs/decisions.md](.claude/docs/decisions.md) | 추후 검토가 필요한 미결정 사항 목록 |

### 앱/패키지별 문서

| | 문서 |
|--------|------|
| @hoon/mum-mu-frontend | [apps/mum-mu-frontend/.claude/CLAUDE.md](../apps/mum-mu-frontend/.claude/CLAUDE.md) |
| @hoon/ui | [packages/ui/.claude/CLAUDE.md](../packages/ui/.claude/CLAUDE.md) |
| @hoon/utils | [packages/utils/.claude/CLAUDE.md](../packages/utils/.claude/CLAUDE.md) |
| @hoon/config | [packages/config/.claude/CLAUDE.md](../packages/config/.claude/CLAUDE.md) |
| @hoon/aws | [packages/aws/.claude/CLAUDE.md](../packages/aws/.claude/CLAUDE.md) |
