# 미결정 사항 검토 목록

추후 검토가 필요한 항목들. 결정 시 infra.md 등 관련 문서에 반영할 것.

---

## 인프라

### EC2 인스턴스 타입
- **현재**: t2.micro (프리티어)
- **선택지**: t2.small / t3.micro / t3.small / t4g 시리즈
- ECS Fargate 마이그레이션 시 자동 해결됨

### CodeArtifact 리전
- **현재**: us-east-1 (EC2는 ap-northeast-2로 다름)
- **선택지**: ap-northeast-2로 통일 / us-east-1 유지
- 현재 CodeArtifact 실질적으로 미사용 상태라 우선순위 낮음

### 보안 그룹 - SSH 22번 전체 개방
- **현재**: 0.0.0.0/0 (전체 개방)
- **선택지**: 특정 IP만 허용 / VPN 사용 / 전체 개방 유지
- ECS Fargate 마이그레이션 시 EC2 제거로 자동 해결됨

### Route 53 라우팅 정책
- **현재**: 단순 라우팅 (EC2 1대)
- **선택지**: 가중치 기반 / 장애 조치 / 지연 시간 기반
- ECS Fargate + ALB 도입 시 재검토 필요

---

## 패키지 아키텍처

### ~~Dockerfile workspace 패키지 구조 전체 개선~~ ✅ 해소 (2026-07-12)
- `turbo prune @hoon/mum-mu-frontend --docker` 패턴으로 해결 — 패키지별 수동 COPY·선빌드 순서 하드코딩 제거, 패키지 추가/삭제 시 Dockerfile 수정 불필요
- 원래 방향이었던 CodeArtifact 분리 없이 해결됨 (아래 항목 참고)

### @hoon/aws CodeArtifact 분리 — 우선순위 하향 (2026-07-12)
- **원래 동기였던 Dockerfile 문제는 turbo prune 채택으로 해소됨** — Docker 빌드 경량화 목적으로는 더 이상 불필요
- 남는 효과는 독립 버전 관리·배포 주기 분리뿐 — 외부 프로젝트에서 `@hoon/aws`를 쓰게 되거나 앱별로 다른 버전을 고정할 필요가 생기면 재검토
- 참고용 기존 작업 순서: `private: true` 제거 → `packages-publish.yml`에 포함 → CodeArtifact publish → 앱에서 버전 참조로 변경

---

## 프론트엔드 아키텍처

### 라우트 경계 lint의 경로 해석 기반 전환
- **현재**: `no-restricted-imports` 정규식 — 라우트 비공개 폴더 `_` 접두사 어휘 기반, 우회 경로(별칭·상향·2단 상향·하향) 차단을 픽스처로 검증 (2026-08-17)
- **선택지**: 현재 유지 / eslint-plugin-boundaries 등 경로 해석 기반 플러그인 전환 (import를 실제 경로로 해석해 우회 자체가 불가능)
- **재검토 조건**: 라우트 5개 이상으로 증가, 또는 정규식 우회 구멍 재발견 시
- 알려진 한계: 비공개 폴더 내부에 하위 폴더를 만들면 형제 비공개 폴더 접근(`../../_x`)이 차단됨 — 당분간 비공개 폴더 평평하게 유지로 대응 (conventions.md 명시)

### e2e 디렉토리 구조 — 플랫 유지, 분리 조건 정의 (2026-08-22)
- **현재**: `e2e/` 평평한 구조, 라우트당 spec 1개 — 파일명이 라우트 경로를 인코딩 (`perf-timeline.spec.ts` = `/perf/timeline`)
- **방향**: 크로스 페이지 사용자 여정 e2e가 처음 생기면 `e2e/pages/`(라우트 구조 미러링) + `e2e/flows/`(여정)로 분리 — 페이지 스코프 테스트와 여정 테스트는 분류 기준이 달라 한 축으로 못 묶음
- **전환 조건**: 게시판/백엔드 연동 등 여러 페이지를 관통하는 플로우 테스트가 필요해질 때. 그 전 선제 분리 금지 (선제 추상화 금지 철학)

### 테스트 파일 존재 기계 검사 스크립트
- **현재**: 층별 테스트 의무(conventions.md)는 문서 규칙 — features/·packages/ 로직 파일 옆 `.test.ts` 존재를 사람이 확인
- **선택지**: sibling 체크 스크립트를 CI Verify에 추가 / 문서 규칙 유지
- **도입 조건**: 테스트 누락이 실제로 발견되거나, features 파일 수가 늘어 육안 확인이 부담될 때

### React 훅 테스트 환경 (jsdom + Testing Library)
- **현재**: 훅 3개(useChat·useUpload·useTimelineRecording)는 `test.todo` + e2e 간접 커버
- **도입 조건**: 컴포넌트 테스트가 필요해지는 시점 — 도입 시 todo 3건 해소할 것

---

## 배포 자동화

### ~~GitHub Release 자동 생성~~ ✅ 결정 — 수동 유지 (2026-07-25)
- 배포 빈도가 낮고 릴리즈 노트를 직접 다듬는 현재 단계에서는 수동 생성 유지
- 재검토 조건: 배포 빈도 증가 시. 자동화 시 함께 결정할 것: Assets 첨부 항목 (pnpm size 리포트, 빌드 메타(이미지 digest·Node 버전), cdn zip)
- 릴리즈 노트는 `--generate-notes` + `--notes-start-tag <같은 앱 직전 태그>` (모노레포라 Auto previous tag는 다른 앱 태그를 잡을 수 있음)

### ECR 라이프사이클 정책
- **현재**: 미설정 (이미지 무한 누적)
- **선택지**: 최신 N개만 유지 / 30일 이상 삭제
- 조만간 설정 권장

### 배포 완료 후 헬스체크
- **현재**: docker-compose up -d 후 확인 없음
- **선택지**: 헬스체크 엔드포인트 추가 / curl 응답 확인 / CloudWatch 연동

### packages-publish의 --no-git-checks
- **현재**: git 태그 검증 스킵
- **선택지**: git tags 기반 버전 관리 강제 / 버전 자동 증가 / 현재 유지

---

## Docker / 컨테이너

### CloudFront 캐싱 TTL 전략
- **현재**: 캐시 무효화만 설정, TTL 전략 미설정
- **선택지**: 짧은 TTL / 긴 TTL / 파일 유형별 차등 캐싱

### docker-compose 로컬/프로덕션 분리
- **현재**: 하나의 docker-compose.yml
- **선택지**: docker-compose.local.yml 분리 / 환경변수로 동적 설정

---

## 보안

### IAM 권한 경계 미설정
- **현재**: 권한 경계 없음
- **선택지**: 권한 경계 설정 / 미설정 유지

### AWSCodeArtifactAdminAccess 과도한 권한
- **현재**: Admin 권한
- **선택지**: ReadOnly / PowerUser / Admin 유지
- CodeArtifact 실질적 미사용 상태라 우선순위 낮음

### EC2 SSH 키 로테이션 정책
- **현재**: 정책 없음
- ECS Fargate 마이그레이션 시 EC2 제거로 자동 해결됨

---

## 기타

### EC2 추가 설정
- **현재**: 미설정
- **선택지**: swap 메모리 / CloudWatch 모니터링 / 스냅샷 백업
- ECS Fargate 마이그레이션 시 자동 해결됨
