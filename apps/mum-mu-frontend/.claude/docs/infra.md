# mum-mu-frontend 인프라

## AWS 리소스

| 서비스 | 상세 |
|--------|------|
| EC2 t2.micro | `mummu-service-prod`, ap-northeast-2, 탄력적 IP: `EC2_HOST` |
| ECR | `730307442323.dkr.ecr.ap-northeast-2.amazonaws.com/mummu-service-prod` |
| CloudFront | ID: `E5UQ18FPDEGMT`, 도메인: `d2nztv84gcfi8y.cloudfront.net` |
| Route 53 | `mum-mu.com` → CloudFront `E5UQ18FPDEGMT` (별칭), `ec2.mum-mu.com` → EC2 |
| S3 | `mummu-cdn-prod` — 이미지 업로드 대상 버킷 (`uploads/` 프리픽스)

## 배포 흐름
```
GitHub Actions (deploy-mum-mu-frontend.yml)
  → Docker 빌드
  → ECR push
  → CloudFront 캐시 무효화
  → EC2 pull & restart
```

## EC2 구성
- nginx: EC2 OS에 직접 설치, 80번 포트 (리버스 프록시)
- Docker: `127.0.0.1:3000:3000` 바인딩 (외부 직접 접근 차단)
- pm2: Docker 컨테이너 내부에서 클러스터 모드 실행
- docker-compose restart: `unless-stopped`
- OS 유저: `ec2-user`

## 보안 그룹 (mummu-service-prod-sg)
- SSH(22): 0.0.0.0/0 전체 개방 (추후 IP 제한 검토 필요)
- HTTP(80): CloudFront prefix list (pl-22a6434b) 만 허용

## EC2 IAM 역할 (`mummu-ec2-role`)

| 정책명 | 권한 | 리소스 |
|--------|------|--------|
| S3UploadOriginImages | `s3:PutObject` | `arn:aws:s3:::mummu-cdn-prod/uploads/*` |

## S3 CORS 설정 (`mummu-cdn-prod`)
```json
{
  "AllowedOrigins": ["https://mum-mu.com", "http://localhost:3000"],
  "AllowedMethods": ["PUT"],
  "AllowedHeaders": ["Content-Type"],
  "MaxAgeSeconds": 300
}
```
> 브라우저에서 Presigned URL로 직접 PUT 업로드하기 위해 필요

## 트래픽 증가 시 마이그레이션 플랜
```
EC2 단독 (현재)
    ↓
EC2 + ALB
    ↓
ECS Fargate + ALB (오토스케일링)
```
