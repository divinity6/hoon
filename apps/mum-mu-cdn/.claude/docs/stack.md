# mum-mu-cdn 기술 스택

## 핵심 스택
- Runtime: Node.js 22.x (Lambda@Edge)
- 이미지 처리: sharp
- 스토리지: S3
- CDN: CloudFront (Lambda@Edge 연동)
- 배포 리전: us-east-1 (Lambda@Edge 요건)

## sharp 빌드
Lambda@Edge 실행 환경은 Amazon Linux 2023이므로 로컬 macOS 또는 Ubuntu(GitHub Actions)에서 설치한 sharp 사용 불가.
반드시 `Dockerfile.build`로 Amazon Linux 환경에서 빌드해야 함.

### GitHub Actions (자동 배포)
`apps/mum-mu-cdn/Dockerfile.build`가 빌드를 담당:
- 베이스 이미지: `public.ecr.aws/lambda/nodejs:20` (Amazon Linux 2023)
- `dnf install zip` → `npm install` → `zip` 생성
- 워크플로우에서 `docker build` → `docker cp`로 zip 추출

> **주의**: GitHub Actions가 Ubuntu(Linux x86_64)여도 GLIBC 버전이 Amazon Linux와 달라 sharp 바이너리 불일치 발생 → Docker 필수

### 로컬 수동 빌드 (긴급 시)
```bash
# origin-response: Dockerfile.build로 빌드 (Amazon Linux 환경 필수)
cd apps/mum-mu-cdn
docker build -f Dockerfile.build -t cdn-origin-response-build .
id=$(docker create cdn-origin-response-build)
docker cp $id:/build/origin-response.zip src/origin-response.zip
docker rm $id

# viewer-request: 의존성 없음 — viewer-request/ 안에서 zip 실행
cd apps/mum-mu-cdn/src/viewer-request
zip -r ../viewer-request.zip .
```

> **zip은 반드시 각 함수 디렉토리 안에서 실행** — `index.handler`가 zip 루트의 `index.js`를 찾기 때문
> 부모 디렉토리에서 `zip -r viewer-request.zip viewer-request/` 하면 `viewer-request/index.js`로 묶여서 실패

## Lambda@Edge 트리거
| 트리거 | 역할 | 메모리 | 제한시간 |
|--------|------|--------|---------|
| Viewer Request | 파라미터 파싱, 캐시 키 정규화 | 128MB | 5초 |
| Origin Response | sharp 리사이징 실행 | 512MB | 30초 |

## 배포 커맨드
### 자동 배포 (권장)
`release/mum-mu-cdn/**` 브랜치 push → GitHub Actions 자동 실행
`.github/workflows/deploy-mum-mu-cdn.yml` 참고

### 수동 배포 (긴급 시)
```bash
# 1. origin-response 빌드 (Dockerfile.build 사용)
cd apps/mum-mu-cdn
docker build -f Dockerfile.build -t cdn-origin-response-build .
id=$(docker create cdn-origin-response-build)
docker cp $id:/build/origin-response.zip src/origin-response.zip
docker rm $id

# 2. viewer-request 빌드 (viewer-request/ 안에서 zip)
cd apps/mum-mu-cdn/src/viewer-request
zip -r ../viewer-request.zip .

# 3. Lambda 코드 업데이트 — update 후 wait 필수 (ResourceConflictException 방지)
cd apps/mum-mu-cdn/src
aws lambda update-function-code --function-name mum-mu-cdn-viewer-request --zip-file fileb://viewer-request.zip --region us-east-1
aws lambda wait function-updated --function-name mum-mu-cdn-viewer-request --region us-east-1
aws lambda update-function-code --function-name mum-mu-cdn-origin-response --zip-file fileb://origin-response.zip --region us-east-1
aws lambda wait function-updated --function-name mum-mu-cdn-origin-response --region us-east-1

# 4. 버전 발행
aws lambda publish-version --function-name mum-mu-cdn-viewer-request --region us-east-1
aws lambda publish-version --function-name mum-mu-cdn-origin-response --region us-east-1
```

## CloudFront 캐시 설정
- Cache Key에 `w`, `h`, `q`, `f`, `t` 쿼리 파라미터 포함
- 파라미터 조합별로 개별 캐싱
