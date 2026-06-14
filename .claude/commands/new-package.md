---
name: new-package
description: 새 패키지를 생성하고 프로젝트에 연결한다
triggers: 패키지 추가, new package, 패키지 생성
---

새 패키지를 추가한다. 체크포인트를 순서대로 반드시 실행할 것.

## 입력 파싱
`$ARGUMENTS` 에서 아래 형식으로 파싱:
```
/new-package <패키지명>
예) /new-package aws
```
인자가 없으면 사용자에게 확인 후 진행:
1. **패키지명** — `@hoon/<이름>` 형식
2. **패키지 용도** — React 컴포넌트 / 순수 TS / AWS SDK 등 (tsconfig base 선택에 활용)

## 체크포인트

### 1. 사전 규칙 검증 (규칙 기반)
- `packages/<이름>/` 디렉토리 미존재 확인 (중복 방지)
- 패키지명 형식 확인: 소문자 + 하이픈만 허용

### 2. 디렉토리 및 기본 파일 생성 (규칙 기반)
- `packages/<이름>/src/index.ts`
- `packages/<이름>/package.json` — `name: @hoon/<이름>`, `private: true`
- `packages/<이름>/tsconfig.json` — 용도에 맞는 base 선택
  - React 컴포넌트 → `react-library.json`
  - 순수 TS → `library.json`
  - AWS SDK → `library.json` + `moduleResolution: "node16"` 추가

### 3. .claude/CLAUDE.md 작성 (LLM 판단)
`packages/<이름>/.claude/CLAUDE.md` 작성:
- 패키지 목적
- 현재 유틸/컴포넌트 목록
- 추가 방법
- 주의사항

### 4. Dockerfile COPY 라인 추가 (규칙 기반)
`apps/mum-mu-frontend/Dockerfile`에 추가:
```dockerfile
COPY packages/<이름>/package.json ./packages/<이름>/
```

### 5. 빌드 검증 (규칙 기반)
```bash
pnpm install
pnpm build
```
실패 시 에러 유형 분류 (LLM 판단):
- 타입 에러 → tsconfig 설정 확인
- 모듈 누락 → package.json dependencies 확인

### 6. 문서 업데이트 (LLM 판단)
- `CLAUDE.md` 패키지 구조에 `packages/<이름> → @hoon/<이름>` 추가
- `CLAUDE.md` 앱/패키지별 문서 목차에 링크 추가

## 종료 기준
- [ ] 디렉토리 및 파일 생성 완료
- [ ] .claude/CLAUDE.md 작성 완료
- [ ] Dockerfile COPY 라인 추가 완료
- [ ] pnpm install + pnpm build 성공
- [ ] CLAUDE.md 문서 업데이트 완료

## 출력
```
패키지 생성 완료: @hoon/<이름>
빌드: 성공/실패
문서 업데이트: 완료
```
