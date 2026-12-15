# 배포 인프라

## 브랜치·배포 전략 (trunk-based)
- `main` — 단일 통합 브랜치(trunk). 모든 작업이 여기로 모이고, 태그·배포·릴리즈의 기준
- `feature/*` — 기능 개발 (짧게 유지 후 main 합류)
- **배포 = 태그 push**: 배포할 main 커밋에 `<앱명>/vX.X.X` 태그를 찍어 push하면 자동 배포 트리거
  - 태그 = 배포 커밋 = GitHub Release 단위로 단일화 (release 브랜치·develop 이원화는 태그와의 이중 관리 문제로 2026-07-18 폐기)
  - 모든 앱이 릴리즈 대상이며, mum-mu-frontend 외 앱 릴리즈는 `--latest=false`로 생성 — Latest 배지는 대표 앱(mum-mu-frontend)에 고정 (2026-08-16 결정)
  - 같은 태그 재push는 git이 거부 → 재배포는 반드시 새 버전

## GitHub Actions
- IAM `mummu-github-actions-role` — OIDC sub 조건: `refs/heads/main` + `refs/tags/*` (태그 트리거 배포용)
- `packages-publish.yml` — `packages/**` 변경 시 CodeArtifact publish

## 공통 AWS 리소스

| 서비스 | 상세 | 예상 비용 |
|--------|------|-----------|
| ACM | mum-mu.com + *.mum-mu.com (us-east-1, DNS 검증) | 무료 |
| IAM | `mummu-github-actions-role` (OIDC, main + refs/tags/* 허용) | 무료 |
| Route 53 | `mum-mu.com` 호스팅 영역 ID: `Z07256421AZOHWIQCV7FP` | ~$1/월 |
| CodeArtifact | `mummu` 도메인, `mummu-npm` 레포 (us-east-1) — 현재 미사용 | ~$1/월 |

## 앱별 인프라

| 앱 | 문서 | 비고 |
|----|------|------|
| mum-mu-frontend | [apps/mum-mu-frontend/.claude/docs/infra.md](../../apps/mum-mu-frontend/.claude/docs/infra.md) | EC2 + CloudFront |
| mum-mu-cdn | [apps/mum-mu-cdn/.claude/docs/infra.md](../../apps/mum-mu-cdn/.claude/docs/infra.md) | Lambda@Edge + S3 + CloudFront |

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
| `EC2_HOST` | EC2 탄력적 IP (값은 시크릿에만 둔다, 문서와 커밋에 적지 않음) |
| `EC2_SSH_KEY` | EC2 SSH 프라이빗 키 (mummu-service-prod-v2.pem) |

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

## 장기 계획
- ECS Fargate 마이그레이션 (오토스케일링, ALB 도입)
- CloudWatch 모니터링 연동
- 부하테스트 + 오토스케일링 시각화 기능 추가
- Node.js 백엔드 서버 추가 (`apps/mum-mu-backend`, `backend.mum-mu.com`) — 근거는 게시판·부하테스트 (AI 챗봇은 2026-09-05 폐지, roadmap 폐지 항목)
