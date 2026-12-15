# mum-mu-frontend 인프라

## AWS 리소스

| 서비스 | 상세 |
|--------|------|
| EC2 t2.micro | `mummu-service-prod`, ap-northeast-2, 탄력적 IP는 Actions 시크릿 `EC2_HOST`(문서에 적지 않음) |
| ECR | `730307442323.dkr.ecr.ap-northeast-2.amazonaws.com/mummu-service-prod` |
| CloudFront | ID: `E5UQ18FPDEGMT`, 도메인: `d2nztv84gcfi8y.cloudfront.net`. 오리진 `ec2.mum-mu.com`(http-only) |
| CloudFront 캐시 동작 | 기본: AWS 관리형 `UseOriginCacheControlHeaders`(`83da9c7e-…`) — 오리진 Cache-Control 존중, **쿼리 스트링은 캐시 키에 없고 오리진에도 전달되지 않음**. `/_next/image*`: 커스텀 정책 `mummu-next-image`(`7be8d2b6-5578-4d32-ab0f-ffa6d050a45c`) — 쿼리 스트링 전부 + `Accept` 헤더를 캐시 키에 포함, 쿠키 제외, gzip/brotli, TTL 0/0/1년(오리진 헤더 존중). 2026-09-14 추가 |
| Route 53 | `mum-mu.com` → CloudFront `E5UQ18FPDEGMT` (별칭), `ec2.mum-mu.com` → EC2 |
| S3 | `mummu-cdn-prod` — 이미지 업로드 대상 버킷 (`uploads/` 프리픽스)

## CloudFront와 Next 이미지 최적화 (2026-09-14 사고 기록)
- 증상: 대문 3D 폴백 이미지가 운영에서만 깨짐(로컬·컨테이너 정상). v0.0.2 배포 시점부터 실제로는 한 번도 안 나오고 있었고, 로드 전 alt 텍스트 깜빡임으로만 보였음
- 원인: `/_next/image?url=…&w=…&q=…`가 기본 캐시 정책을 타면서 쿼리 스트링이 오리진에 전달되지 않아 Next가 `"url" parameter is required`로 400. 오리진 직접 확인은 보안 그룹(CloudFront prefix list만 80 허용) 때문에 불가 → 정책 설정으로 확정
- 조치: `/_next/image*` 캐시 동작 + 커스텀 정책 추가(위 표). 첫 적용 때 `Accept`를 키에 안 넣어 검증용 curl(Accept 없음)의 **jpeg 변환본이 캐시돼 브라우저에도 jpeg(투명 배경 소실)가 나가는 2차 사고** → `Accept` 헤더를 캐시 키에 추가하고 `/_next/image*` 재무효화. Next는 `Vary: Accept`로 webp/jpeg를 분기하는데 CloudFront는 캐시 키에 넣은 헤더만 Vary로 존중한다
- 검증 규칙: 이미지 최적화 라우트를 curl로 확인할 때는 반드시 브라우저와 같은 `Accept: image/avif,image/webp,…`를 붙인다(안 붙이면 그 응답이 캐시에 박힘). 무효화는 `/_next/image*`
- 주의: `/api/*`도 기본 정책이라 쿼리 스트링이 잘림 — 쿼리를 쓰는 API가 생기면 별도 동작 필요(decisions.md). 코드·재배포 없이 CloudFront만으로 해결됨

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
