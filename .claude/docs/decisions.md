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

### Dockerfile workspace 패키지 구조 전체 개선 ← 다음 작업 예정
- **현재 문제**: workspace 패키지(`@hoon/aws` 등)를 Docker 안에서 직접 빌드 — node_modules 복사 스텝이 패키지마다 늘어나고, 선빌드 순서도 직접 관리해야 함. 구조가 지저분하고 확장성 없음
- **방향**: CodeArtifact로 패키지 전체 분리 (아래 항목 참고) + Dockerfile 단순화
- `@hoon/aws` CodeArtifact 분리가 선행되어야 함

### @hoon/aws CodeArtifact 분리 ← 다음 작업 예정
- **현재**: `workspace:*` 참조 — Docker 빌드 시 소스 전체 복사 + `pnpm --filter @hoon/aws build` 선빌드 필요
- **목표**: CodeArtifact publish 후 버전 참조 (`"@hoon/aws": "0.1.0"`) — Docker 빌드 시 npm install로 이미 컴파일된 dist/만 받아옴
- **작업 순서**:
  1. `packages/aws/package.json` → `private: true` 제거
  2. `packages-publish.yml` 워크플로에 `@hoon/aws` 포함 (현재 ui, utils만 publish)
  3. CodeArtifact에 `@hoon/aws` publish (workflow_dispatch)
  4. `apps/mum-mu-frontend/package.json` → `"@hoon/aws": "workspace:*"` → `"@hoon/aws": "0.1.x"` 변경
  5. `Dockerfile` → `@hoon/aws build` 선빌드 스텝 제거, `packages/aws` 복사 라인 제거
- **효과**: Docker 빌드 경량화, workspace 패키지 의존성 분리, 독립 버전 관리

---

## 배포 자동화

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
