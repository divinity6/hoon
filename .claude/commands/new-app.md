---
name: new-app
description: 새 앱을 생성하고 배포 파이프라인까지 연결한다
triggers: 앱 추가, new app, 앱 생성
---

새 앱을 추가한다. 체크포인트를 순서대로 반드시 실행할 것.

## 입력 파싱
`$ARGUMENTS` 에서 아래 형식으로 파싱:
```
/new-app <앱명> <종류>
예) /new-app api nodejs
예) /new-app admin nextjs
```
인자가 없거나 부족하면 사용자에게 확인 후 진행:
1. **앱명** — 소문자 + 하이픈
2. **앱 종류** — Next.js / Node.js 서버 / 기타

## 체크포인트

### 1. 사전 규칙 검증 (규칙 기반)
- `apps/<이름>/` 디렉토리 미존재 확인 (중복 방지)
- 앱명 형식 확인: 소문자 + 하이픈만 허용
- `.github/workflows/deploy-<이름>.yml` 미존재 확인

### 2. 앱 디렉토리 및 기본 파일 생성 (규칙 기반)
종류에 맞게 생성:
- **Next.js** → `package.json`, `tsconfig.json`, `next.config.ts`, `app/` 구조
- **Node.js** → `package.json`, `tsconfig.json`, `src/index.ts`
- `Dockerfile` — 루트 기준 multi-stage 빌드 (`.claude/docs/infra.md` 참고)
- `apps/<이름>/.claude/docs/stack.md` — 앱별 기술 스택 문서 작성

### 3. .claude/CLAUDE.md 작성 (LLM 판단)
`apps/<이름>/.claude/CLAUDE.md` 작성:
- 앱 목적
- 디렉토리 구조
- 주요 설정
- 빌드/실행 명령어

### 4. GitHub Actions 워크플로우 추가 (규칙 기반)
`.github/workflows/deploy-<이름>.yml` 생성:
- 트리거 브랜치: `release/<이름>/**`
- `deploy-mum-mu-frontend.yml` 구조 참고하여 작성

### 5. 빌드 검증 (규칙 기반)
```bash
pnpm install
pnpm build
```
실패 시 에러 유형 분류 (LLM 판단):
- 타입 에러 → tsconfig 설정 확인
- 모듈 누락 → package.json dependencies 확인

### 6. 문서 업데이트 (LLM 판단)
- `CLAUDE.md` 패키지 구조에 `apps/<이름> → @hoon/<이름>` 추가
- `CLAUDE.md` 앱 추가 시 체크리스트 항목 확인
- `CLAUDE.md` 앱/패키지별 문서 목차에 링크 추가
- `.claude/docs/infra.md` 장기 계획 업데이트

## 종료 기준
- [ ] 디렉토리 및 파일 생성 완료
- [ ] .claude/CLAUDE.md 작성 완료
- [ ] deploy-<이름>.yml 워크플로우 추가 완료
- [ ] pnpm install + pnpm build 성공
- [ ] CLAUDE.md 문서 업데이트 완료

## 출력
```
앱 생성 완료: @hoon/<이름>
종류: <Next.js/Node.js>
워크플로우: deploy-<이름>.yml
배포 브랜치: release/<이름>/**
빌드: 성공/실패
```
