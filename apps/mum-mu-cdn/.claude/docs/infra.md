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
| 런타임 | Node.js 22.x |
| 아키텍처 | x86_64 |
| 메모리 | 128MB |
| 제한시간 | 5초 |
| 역할 | `mum-mu-image-lambda-role` |
| 현재 버전 | `:12` (CloudFront 연결) |

**역할**: URL 쿼리 파라미터(w, h, q, f) 정규화 + 캐시 키 설정

### 3-2. Origin Response

**함수명**: `mum-mu-cdn-origin-response`

| 항목 | 값 |
|------|-----|
| 런타임 | Node.js 22.x |
| 아키텍처 | x86_64 |
| 메모리 | 512MB |
| 제한시간 | 30초 |
| 역할 | `mum-mu-image-lambda-role` |
| 현재 버전 | `:16` (CloudFront 연결) |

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

### 오리진 요청 정책 (커스텀 생성)

**정책명**: `mum-mu-cdn-origin-request-policy`
**ID**: `e0b0a552-2157-41de-8118-ae54c4d27683`

| 항목 | 값 |
|------|-----|
| 쿼리 파라미터 전달 | `w`, `h`, `q`, `f`, `t` |
| 헤더 전달 | 없음 |
| 쿠키 전달 | 없음 |

> origin-response Lambda가 `request.querystring`으로 리사이징 파라미터를 읽으려면 반드시 필요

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

**역할명**: `mummu-github-actions-role`
**정책명**: `mummu-cdn-deploy-policy` (현재 버전: v5)

### Lambda 권한

| Action | 설명 |
|--------|------|
| `lambda:UpdateFunctionCode` | 코드 zip 업로드 |
| `lambda:PublishVersion` | 버전 게시 |
| `lambda:GetFunction` | 함수 정보 조회 |
| `lambda:GetFunctionConfiguration` | 함수 설정 조회 |
| `lambda:AddPermission` | CloudFront 호출 권한 부여 (버전별) |
| `lambda:UpdateFunctionConfiguration` | 런타임 업데이트 |
| `lambda:EnableReplication*` | CloudFront가 Lambda를 엣지 리전으로 복제 |

**리소스**: 함수 ARN + 버전 ARN 모두 포함
```
arn:aws:lambda:us-east-1:730307442323:function:mum-mu-cdn-viewer-request
arn:aws:lambda:us-east-1:730307442323:function:mum-mu-cdn-viewer-request:*
arn:aws:lambda:us-east-1:730307442323:function:mum-mu-cdn-origin-response
arn:aws:lambda:us-east-1:730307442323:function:mum-mu-cdn-origin-response:*
```

> `lambda:AddPermission`은 특정 버전(`:3`, `:4` 등)에 실행되므로 버전 ARN(`:*`) 필수
> `lambda:EnableReplication*`은 `cloudfront:UpdateDistribution` 시 내부적으로 호출됨 — 없으면 AccessDenied

### CloudFront 권한

| Action | 설명 |
|--------|------|
| `cloudfront:GetDistribution` | 배포 정보 조회 |
| `cloudfront:GetDistributionConfig` | 배포 설정 조회 |
| `cloudfront:UpdateDistribution` | Lambda@Edge 버전 ARN 교체 |
| `cloudfront:CreateInvalidation` | 캐시 무효화 |

**리소스**: `*`

---

## 완료 체크리스트

- [x] IAM 역할 `mum-mu-image-lambda-role` 생성
- [x] S3 버킷 `mummu-cdn-prod` 생성 (퍼블릭 액세스 차단)
- [x] Lambda `mum-mu-cdn-viewer-request` 생성 (us-east-1) — ARN: `arn:aws:lambda:us-east-1:730307442323:function:mum-mu-cdn-viewer-request`, 현재 버전 `:1`
- [x] Lambda `mum-mu-cdn-origin-response` 생성 (us-east-1) — ARN: `arn:aws:lambda:us-east-1:730307442323:function:mum-mu-cdn-origin-response`, 현재 버전 `:6`
- [x] OAC 생성 — ID: `E1S709V8VVFDYT` (mummu-cdn-oac)
- [x] 캐시 정책 생성 — ID: `2a0b555e-60fe-4cfb-85cc-ab937527725f` (mum-mu-cdn-cache-policy)
- [x] CloudFront 배포 생성 — ID: `E1ZA933STH7KR`, 도메인: `d25wtr9djyu8hg.cloudfront.net`
- [x] S3 버킷 정책에 OAC ARN 추가 (CloudFront 배포 ARN으로 제한)
- [x] Origin Request Policy 생성 — ID: `e0b0a552-2157-41de-8118-ae54c4d27683` (w, h, q, f, t 전달)
- [x] IAM 역할 `mum-mu-image-lambda-role`에 S3 읽기 권한 추가 (`S3ReadOriginImages` 인라인 정책, `mummu-cdn-prod/*`)
- [x] Lambda@Edge CloudFront 연결 (viewer-request:1, origin-response:6)
- [x] `cdn.mum-mu.com` 동작 확인 완료 (리사이징 + webp 변환 + EXIF 방향 자동 적용)
- [x] Route 53 `cdn.mum-mu.com` A 레코드 추가 (CloudFront 알리아스)
- [x] GitHub Actions IAM 역할 권한 추가 (`mummu-cdn-deploy-policy` v5 → `mummu-github-actions-role`)
  - Lambda 7개 액션 + 버전 ARN 포함 (AddPermission, UpdateFunctionConfiguration, EnableReplication* 추가)
  - CloudFront 4개 액션
- [x] GitHub Actions 워크플로우 자동 배포 완성 — viewer-request:12, origin-response:16, 동작 확인 완료
  - `Dockerfile.build` 추가: Lambda(Amazon Linux 2023) 환경에서 npm install + zip 빌드
  - sharp 바이너리 호환 문제 해결 (Ubuntu GLIBC vs Amazon Linux GLIBC)
  - Lambda 런타임 Node.js 22.x 업데이트 완료
  - `aws lambda wait function-updated` 추가 (ResourceConflictException 방지)
  - viewer-request / origin-response 모두 zip을 함수 디렉토리 안에서 실행 (`index.handler` → zip 루트에 `index.js` 필요)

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
