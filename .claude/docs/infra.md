# 배포 인프라

## 아키텍처
```
사용자 → HTTPS(443) → CloudFront → HTTP(80) → nginx(EC2) → Docker:3000 (Next.js)
```

## 브랜치 전략
- `feature/*` — 기능 개발
- `develop` — 개발 통합 브랜치
- `release/mum-mu-frontend/vX.X.X` — mum-mu 배포용 브랜치 (push 시 자동 배포 트리거)
- `main` — 안정 코드 보관 (직접 배포 안 함)

## GitHub Actions
- `deploy-mum-mu-frontend.yml` — `release/mum-mu-frontend/**` push 또는 수동 실행(workflow_dispatch) 시 트리거
  - paths 조건 없음 (브랜치 push만으로 트리거)
  - Docker 빌드 → ECR push → CloudFront 캐시 무효화 → EC2 배포
  - concurrency: cancel-in-progress true (진행 중 배포 취소, 최신만 배포)
- `packages-publish.yml` — `packages/**` 변경 시 CodeArtifact publish
- IAM `mummu-github-actions-role` — `release/*` 와일드카드로 모든 앱 배포 커버

## ECR 이미지 태그 전략
- commit SHA + latest 두 가지 태그 병행
- 라이프사이클 정책 미설정 (이미지 무한 누적 중 → 추후 설정 필요)

## AWS 리소스

| 서비스 | 상세 | 예상 비용 |
|--------|------|-----------|
| EC2 t2.micro | `mummu-service-prod`, 서울 ap-northeast-2, 탄력적 IP: EC2_HOST | ~$10/월 |
| ECR | `730307442323.dkr.ecr.ap-northeast-2.amazonaws.com/mummu-service-prod` | ~$1/월 |
| CloudFront | ID: `E5UQ18FPDEGMT`, 도메인: `d2nztv84gcfi8y.cloudfront.net` (mum-mu.com) | 트래픽 기반 |
| CloudFront | `images.mum-mu.com` CNAME (이미지 리사이징 전용, 별도 배포) | 트래픽 기반 |
| S3 | `mummu-images-prod` (이미지 원본 저장, ap-northeast-2, 퍼블릭 액세스 전체 차단) | ~$1/월 |
| Lambda@Edge | `mum-mu-image-viewer-request`, `mum-mu-image-origin-response` (us-east-1) | 요청 기반 |
| IAM | `mum-mu-image-lambda-role` (Lambda@Edge 실행용, AWSLambdaBasicExecutionRole) | 무료 |
| Route 53 | `mum-mu.com` → CloudFront (별칭), `ec2.mum-mu.com` → EC2, `images.mum-mu.com` → CloudFront (별칭) | ~$1/월 |
| ACM | mum-mu.com + *.mum-mu.com (us-east-1, DNS 검증) | 무료 |
| IAM | `mummu-github-actions-role` (OIDC, release/* + main 허용) | 무료 |
| CodeArtifact | `mummu` 도메인, `mummu-npm` 레포 (us-east-1) — 현재 미사용 | ~$1/월 |

## 로컬 자격증명 파일

| 파일 | 설명 |
|------|------|
| `/Users/hoon/web/keys/aws_ec2_mummu/mummu-service-prod-v2.pem` | EC2 SSH 접속 키 |
| `/Users/hoon/web/keys/aws_ec2_mummu/mummu-admin_accessKeys.csv` | mummu-admin IAM 액세스 키 (CLI용) |
| `/Users/hoon/web/keys/aws_ec2_mummu/mummu-admin_credentials.csv` | mummu-admin IAM 콘솔 자격증명 |

> 위 파일들은 절대 git에 커밋하지 말 것.

## GitHub Secrets

| Secret | 설명 |
|--------|------|
| `AWS_ROLE_ARN` | GitHub Actions용 IAM 역할 ARN (OIDC 인증) |
| `EC2_HOST` | EC2 탄력적 IP (EC2_HOST) |
| `EC2_SSH_KEY` | EC2 SSH 프라이빗 키 (mummu-service-prod-v2.pem) |

## EC2 구성
- nginx: EC2 OS에 직접 설치, 80번 포트 담당 (리버스 프록시)
- Docker: `127.0.0.1:3000:3000` 바인딩 (외부 직접 접근 차단)
- pm2: Docker 컨테이너 내부에서 클러스터 모드로 실행 (CPU 코어 수만큼 프로세스)
- docker-compose restart: `unless-stopped`
- SSH 키: `/Users/hoon/web/keys/aws_ec2_mummu/mummu-service-prod-v2.pem`
- OS 유저: `ec2-user`

## 보안 그룹 (mummu-service-prod-sg)
- SSH(22): 0.0.0.0/0 전체 개방 (추후 IP 제한 검토 필요)
- HTTP(80): CloudFront prefix list (pl-22a6434b) 만 허용

## EC2 초기 세팅 (참고용)
```bash
sudo yum update -y
sudo yum install -y docker
sudo systemctl start docker
sudo usermod -aG docker ec2-user

sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" \
  -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

sudo dnf install -y nginx
sudo systemctl enable nginx && sudo systemctl start nginx
```

## 트래픽 증가 시 마이그레이션 플랜
```
EC2 단독 (현재)
    ↓
EC2 + ALB
    ↓
ECS Fargate + ALB (오토스케일링)
```

## 장기 계획
- ECS Fargate 마이그레이션 (오토스케일링, ALB 도입)
- CloudWatch 모니터링 연동
- 부하테스트 + 오토스케일링 시각화 기능 추가
- Node.js 백엔드 서버 추가 (`apps/mum-mu-backend`, `backend.mum-mu.com`) — `deploy-mum-mu-backend.yml` + `release/mum-mu-backend/**` 브랜치 전략 동일하게 적용
- Claude AI 챗봇 (포트폴리오 페이지에 연동)
