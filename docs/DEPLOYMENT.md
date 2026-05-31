# 배포 파이프라인

## 아키텍처

```
사용자 (HTTPS)
    ↓
Route 53 (mum-mu.com → CloudFront 별칭 A 레코드)
    ↓
CloudFront (CDN + 캐싱, TLS 종료)
    ↓ HTTP (80)
EC2 t2.micro - ec2.mum-mu.com (Docker 컨테이너 실행)
    ↓
ECR (Docker 이미지 저장소)

CodeArtifact (@hoon/ui, @hoon/utils npm 레지스트리)
ACM (mum-mu.com + *.mum-mu.com 와일드카드 인증서, us-east-1)
```

> CloudFront ↔ EC2 구간은 HTTP로 통신. 사용자 ↔ CloudFront 구간은 HTTPS.

---

## AWS 리소스

| 서비스 | 용도 | 예상 비용 |
|--------|------|-----------|
| EC2 t2.micro | Docker 컨테이너 실행 | ~$10/월 |
| ECR | Docker 이미지 저장소 | ~$1/월 |
| CodeArtifact | npm 레지스트리 | ~$1/월 |
| CloudFront | CDN + TLS 종료 | Pay-as-you-go (트래픽 없으면 거의 무료) |
| Route 53 | DNS | ~$1/월 |
| ACM | SSL/TLS 인증서 | 무료 |

### CloudFront 리소스
| 항목 | 값 |
|------|---|
| 배포 ID | E5UQ18FPDEGMT |
| CloudFront 도메인 | d2nztv84gcfi8y.cloudfront.net |
| 오리진 | ec2.mum-mu.com (HTTP 80) |
| 인증서 | mum-mu.com + *.mum-mu.com |

---

## 배포 흐름

### 1. 패키지 배포 (packages/* 변경 시)

```
packages/ui 또는 packages/utils 변경
    ↓
PR → main 머지
    ↓
GitHub Actions (packages-publish.yml) 트리거
    ↓
pnpm install
    ↓
pnpm --filter './packages/**' build
    ↓
AWS CodeArtifact에 퍼블리시
```

### 2. 앱 배포 (apps/web 변경 시)

```
apps/web 변경
    ↓
PR → main 머지
    ↓
GitHub Actions (deploy.yml) 트리거
    ↓
pnpm install (workspace:* 로 @hoon/ui, @hoon/utils 로컬 참조)
    ↓
Docker 빌드 (multi-stage, standalone)
    ↓
ECR 푸시
    ↓
EC2 SSH 접속
    ↓
ECR에서 이미지 pull
    ↓
docker-compose up -d
```

---

## Route 53 레코드

| 레코드 | 유형 | 값 |
|--------|------|----|
| mum-mu.com | A (별칭) | d2nztv84gcfi8y.cloudfront.net |
| ec2.mum-mu.com | A | EC2_HOST (탄력적 IP 고정) |

---

## 파일 구조

```
/
├── docker-compose.yml                    ← EC2 실행용 (로컬은 pnpm dev 사용)
├── docs/DEPLOYMENT.md                    ← 이 파일
├── apps/
│   └── web/
│       └── Dockerfile                    ← multi-stage 빌드
└── .github/
    └── workflows/
        ├── packages-publish.yml          ← CodeArtifact 퍼블리시
        └── deploy.yml                    ← ECR 빌드 + EC2 배포
```

---

## 코드 변경 사항

### `apps/web/next.config.ts`

```ts
const nextConfig: NextConfig = {
  transpilePackages: ['@hoon/ui', '@hoon/utils'],
  output: 'standalone',  // 추가
}
```

### `packages/ui/package.json`, `packages/utils/package.json`

```json
{
  "publishConfig": {
    "registry": "https://mummu-730307442323.d.codeartifact.us-east-1.amazonaws.com/npm/mummu-npm/"
  }
}
```

---

## GitHub Secrets 설정

EC2 배포 및 AWS 인증에 필요한 시크릿:

| Secret | 설명 |
|--------|------|
| `AWS_ROLE_ARN` | GitHub Actions용 IAM 역할 ARN (OIDC 인증) |
| `EC2_HOST` | EC2 퍼블릭 IP |
| `EC2_SSH_KEY` | EC2 SSH 프라이빗 키 (mummu-service-prod-v2.pem) |

---

## EC2 초기 세팅 (1회)

EC2 인스턴스에 Docker 설치 및 ECR 로그인 설정:

```bash
# Docker 설치
sudo yum update -y
sudo yum install -y docker
sudo systemctl start docker
sudo usermod -aG docker ec2-user

# Docker Compose 설치
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" \
  -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# AWS CLI 설치 (ECR 로그인용)
sudo yum install -y awscli
```

---

## 탄력적 IP

EC2 재시작 시 퍼블릭 IP 변경을 방지하기 위해 탄력적 IP 사용.

| 항목 | 값 |
|------|---|
| 탄력적 IP | EC2_HOST |
| 연결된 인스턴스 | mummu-service-prod (i-0a03cf6f7296ba246) |
| 할당 ID | eipalloc-0da09c2d7d7f55781 |

> EC2가 실행 중인 동안은 탄력적 IP 무료. 중지 시 과금됨.

---

## 보안 그룹 설정

EC2 보안 그룹(`mummu-service-prod-sg`) 인바운드 규칙:

| 유형 | 포트 | 소스 | 설명 |
|------|------|------|------|
| SSH | 22 | 0.0.0.0/0 | GitHub Actions 배포용 |
| HTTPS | 443 | 0.0.0.0/0 | (현재 미사용, 추후 검토) |
| HTTP | 80 | pl-22a6434b (CloudFront) | CloudFront에서만 접근 허용 |

> `pl-22a6434b` = `com.amazonaws.global.cloudfront.origin-facing` (AWS 관리형 접두사 목록)

---

## 트래픽 증가 시 마이그레이션 플랜

현재 구조에서 트래픽이 크게 증가할 경우:

```
EC2 단독
    ↓
EC2 + ALB (로드밸런서 추가)
    ↓
ECS Fargate + ALB (Auto Scaling)
```

docker-compose.yml과 Dockerfile은 그대로 재사용 가능.

---

## 패키지 CDN 서빙 전환 계획

현재 `@hoon/ui`, `@hoon/utils` 는 Next.js 빌드 시 번들링되어 포함됨.

향후 서비스가 확장될 경우 아래 방식으로 전환 가능:

1. 패키지를 기능별로 분리 (`@hoon/ui/button`, `@hoon/ui/input` 등)
2. 각 패키지를 UMD 번들로 빌드
3. S3 + CloudFront로 CDN 서빙
4. 여러 서비스에서 동일한 CDN URL로 공유 → 브라우저 캐시 재사용

**현재 번들링 방식을 유지하는 이유:**
- 서비스가 `apps/web` 하나라 CDN 캐시 재사용 이점 없음
- 트리쉐이킹이 번들링 방식보다 불리함
- 패키지 분리 작업이 선행되어야 함
