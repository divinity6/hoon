# AWS 셋업 가이드

Lambda@Edge 이미지 CDN 서비스를 위한 AWS 리소스 생성 순서 및 설정값.

## 생성 순서 (의존관계)

```
1. IAM 역할 (Lambda@Edge 실행용)
       ↓
2. S3 버킷 (이미지 원본 저장)
       ↓
3. Lambda 함수 2개 (us-east-1, 빈 함수로 먼저 생성)
       ↓
4. CloudFront 배포 (S3 오리진 + Lambda@Edge 연결 + OAC)
       ↓
5. Route 53 레코드 (cdn.mum-mu.com → CloudFront)
       ↓
6. GitHub Actions IAM 역할 권한 추가
```

---

## 1. IAM 역할 — Lambda@Edge 실행용

**역할명**: `mum-mu-image-lambda-role`

### 신뢰 정책
Lambda@Edge는 일반 Lambda와 달리 `edgelambda.amazonaws.com`도 신뢰 관계에 추가해야 함.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": [
          "lambda.amazonaws.com",
          "edgelambda.amazonaws.com"
        ]
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

### 연결 정책
- `AWSLambdaBasicExecutionRole` (CloudWatch 로그 기록)
- S3 읽기 권한 (origin-response에서 필요 시)

---

## 2. S3 버킷

**버킷명**: `mummu-cdn-prod`
**리전**: `ap-northeast-2` (서울)

### 설정
- 퍼블릭 액세스 차단: **전체 차단** (CloudFront OAC로만 접근)
- 버전 관리: 비활성화
- 버킷 정책: CloudFront 배포 생성 후 OAC ARN으로 추가 (4번에서)

---

## 3. Lambda 함수 (us-east-1)

> Lambda@Edge는 반드시 **us-east-1**에 생성해야 함.

### 3-1. Viewer Request

**함수명**: `mum-mu-cdn-viewer-request`

| 항목 | 값 |
|------|-----|
| 런타임 | Node.js 20.x |
| 아키텍처 | x86_64 |
| 메모리 | 128MB |
| 제한시간 | 5초 |
| 역할 | `mum-mu-image-lambda-role` |

**역할**: URL 쿼리 파라미터(w, h, q, f) 정규화 + 캐시 키 설정

### 3-2. Origin Response

**함수명**: `mum-mu-cdn-origin-response`

| 항목 | 값 |
|------|-----|
| 런타임 | Node.js 20.x |
| 아키텍처 | x86_64 |
| 메모리 | 512MB |
| 제한시간 | 30초 |
| 역할 | `mum-mu-image-lambda-role` |

**역할**: S3에서 받은 원본 이미지를 sharp로 리사이징 후 반환

> 함수 코드는 빈 핸들러로 먼저 생성 후, GitHub Actions로 실제 코드 배포

---

## 4. CloudFront 배포

**오리진**: `mummu-cdn-prod.s3.ap-northeast-2.amazonaws.com`

### 기본 설정

| 항목 | 값 |
|------|-----|
| CNAME | `cdn.mum-mu.com` |
| ACM 인증서 | 기존 `*.mum-mu.com` (us-east-1) |
| HTTPS | Redirect HTTP → HTTPS |
| HTTP 버전 | HTTP/2 |

### 오리진 액세스 설정 (OAC)
- Origin Access Control 생성 → CloudFront만 S3 접근 허용
- OAC 생성 후 S3 버킷 정책에 자동 추가 (콘솔에서 안내)

### 캐시 정책 (커스텀 생성)

**정책명**: `mum-mu-cdn-cache-policy`

| 항목 | 값 |
|------|-----|
| 캐시 키 — 쿼리 파라미터 | `w`, `h`, `q`, `f` 포함 |
| TTL 최소 | 0초 |
| TTL 기본 | 86400초 (1일) |
| TTL 최대 | 31536000초 (1년) |

> 파라미터 조합별로 캐싱되므로 `?w=300` 과 `?w=600` 은 별도 캐시 엔트리

### Lambda@Edge 연결

| 이벤트 | 함수 |
|--------|------|
| Viewer Request | `mum-mu-cdn-viewer-request:버전ARN` |
| Origin Response | `mum-mu-cdn-origin-response:버전ARN` |

> `$LATEST`는 Lambda@Edge에서 사용 불가 — 반드시 게시된 버전 ARN 사용

---

## 5. Route 53 레코드

**호스팅 영역**: `mum-mu.com`

| 레코드명 | 타입 | 값 |
|----------|------|-----|
| `cdn.mum-mu.com` | A (알리아스) | CloudFront 배포 도메인 |

---

## 6. GitHub Actions IAM 역할 권한 추가

기존 `mummu-github-actions-role`에 아래 권한 추가 필요.

```json
{
  "Effect": "Allow",
  "Action": [
    "lambda:UpdateFunctionCode",
    "lambda:PublishVersion",
    "lambda:GetFunction",
    "lambda:GetFunctionConfiguration",
    "cloudfront:GetDistribution",
    "cloudfront:UpdateDistribution",
    "cloudfront:CreateInvalidation"
  ],
  "Resource": "*"
}
```

---

## 완료 체크리스트

- [x] IAM 역할 `mum-mu-image-lambda-role` 생성
- [x] S3 버킷 `mummu-cdn-prod` 생성 (퍼블릭 액세스 차단)
- [x] Lambda `mum-mu-cdn-viewer-request` 생성 (us-east-1) — ARN: `arn:aws:lambda:us-east-1:730307442323:function:mum-mu-cdn-viewer-request`, 버전 1 발행
- [x] Lambda `mum-mu-cdn-origin-response` 생성 (us-east-1) — ARN: `arn:aws:lambda:us-east-1:730307442323:function:mum-mu-cdn-origin-response`, 버전 1 발행
- [x] OAC 생성 — ID: `E1S709V8VVFDYT` (mummu-cdn-oac)
- [x] 캐시 정책 생성 — ID: `2a0b555e-60fe-4cfb-85cc-ab937527725f` (mum-mu-cdn-cache-policy)
- [x] CloudFront 배포 생성 — ID: `E1ZA933STH7KR`, 도메인: `d25wtr9djyu8hg.cloudfront.net`
- [x] S3 버킷 정책에 OAC ARN 추가 (CloudFront 배포 ARN으로 제한)
- [x] Lambda@Edge 버전 1 CloudFront에 연결 (viewer-request, origin-response)
- [x] Route 53 `cdn.mum-mu.com` A 레코드 추가 (CloudFront 알리아스)
- [x] GitHub Actions IAM 역할 권한 추가 (`mummu-cdn-deploy-policy` → `mummu-github-actions-role`)

---

## AWS 설정 파일 참고

리소스 생성 시 사용한 JSON 설정 파일은 `.claude/configs/` 에 보관됨.
단, `.gitignore` 제외 대상이므로 다른 환경에는 없을 수 있음 — 필요 시 `infra.md` 내용을 참고해서 재생성.

| 파일 | 설명 |
|------|------|
| [configs/cf-cache-policy.json](../configs/cf-cache-policy.json) | CloudFront 캐시 정책 설정 |
| [configs/cf-distribution.json](../configs/cf-distribution.json) | CloudFront 배포 설정 (OAC, Lambda@Edge, ACM 등) |
| [configs/s3-policy.json](../configs/s3-policy.json) | S3 버킷 정책 (OAC 접근 허용) |
| [configs/route53.json](../configs/route53.json) | Route 53 레코드 설정 |
| [configs/iam-policy.json](../configs/iam-policy.json) | GitHub Actions 배포용 IAM 정책 |
