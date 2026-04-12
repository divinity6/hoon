# 배포 파이프라인

## 아키텍처

```
Route 53 (DNS)
    ↓
CloudFront (CDN + 정적 assets 캐싱)
    ↓
EC2 t3.small (Docker 컨테이너 실행)
    ↓
ECR (Docker 이미지 저장소)

CodeArtifact (@hoon/ui, @hoon/utils npm 레지스트리)
```

---

## AWS 리소스

| 서비스 | 용도 | 예상 비용 |
|--------|------|-----------|
| EC2 t3.small | Docker 컨테이너 실행 | ~$15/월 |
| ECR | Docker 이미지 저장소 | ~$1/월 |
| CodeArtifact | npm 레지스트리 | ~$1/월 |
| CloudFront | CDN + 정적 assets 캐싱 | 무료티어 |
| Route 53 | DNS | ~$1/월 |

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
pnpm build --filter=@hoon/ui --filter=@hoon/utils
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
pnpm install (CodeArtifact에서 @hoon/ui, @hoon/utils 참조)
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

## 파일 구조

```
/
├── docker-compose.yml                    ← 로컬 개발 + EC2 실행용
├── DEPLOYMENT.md                         ← 이 파일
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

### `packages/ui/package.json`

```json
{
  "publishConfig": {
    "registry": "https://{domain}-{account}.d.codeartifact.{region}.amazonaws.com/npm/{repository}/"
  }
}
```

### `packages/utils/package.json`

```json
{
  "publishConfig": {
    "registry": "https://{domain}-{account}.d.codeartifact.{region}.amazonaws.com/npm/{repository}/"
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
