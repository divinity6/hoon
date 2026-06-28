# @hoon/mum-mu-cdn

이미지 CDN 서비스. Lambda@Edge + S3 + CloudFront 기반.
도메인: https://cdn.mum-mu.com

## 아키텍처
```
사용자 → cdn.mum-mu.com (CloudFront)
             ↓
       Viewer Request Lambda@Edge  ← URL 파라미터 파싱 + 캐시 키 정규화
             ↓
           S3 (원본 이미지)
             ↓
       Origin Response Lambda@Edge ← sharp로 리사이징
             ↓
       CloudFront 캐시 (파라미터 조합별 저장)
```

## URL 파라미터
```
https://cdn.mum-mu.com/photo.jpg?w=300&h=200&q=80&f=webp
```
| 파라미터 | 설명 | 기본값 |
|----------|------|--------|
| `w` | width (px) | 원본 |
| `h` | height (px) | 원본 |
| `q` | quality (1–100) | 80 |
| `f` | format (webp / jpeg / png) | 원본 포맷 |
| `t` | fit type (contain / cover / fill / inside / outside) | contain |

- `w`, `h` 없이 `f` 또는 `t` 만 단독으로도 동작함
- 포맷 변환 시 `Content-Disposition: inline; filename="파일명.변환포맷"` 헤더 포함 (브라우저 저장 시 변환된 확장자로 제안)

## Lambda@Edge 제약사항
- **반드시 us-east-1에 배포** (Lambda@Edge 요건)
- Origin Response: 메모리 최대 10GB, 실행 시간 최대 30초, 응답 크기 최대 10MB
- sharp는 Amazon Linux 환경에서 빌드 필요 (Docker 사용)

## 구조
```
src/
  viewer-request/index.js   → 파라미터 파싱 + 캐시 키 정규화
  origin-response/index.js  → sharp 리사이징
package.json
```

## 배포
Lambda@Edge는 zip 패키지로 배포 (Docker 빌드 불필요).
- sharp 빌드 시 Amazon Linux 환경 필수
- 배포 전 `.claude/docs/stack.md` 확인

## AWS 리소스
| 리소스 | 상세 |
|--------|------|
| S3 | `mummu-cdn-prod` (원본 이미지 저장) |
| CloudFront | CNAME: `cdn.mum-mu.com` (기존 배포와 별도) |
| Lambda@Edge | `mum-mu-cdn-viewer-request`, `mum-mu-cdn-origin-response` (us-east-1) |
| ACM | 기존 `*.mum-mu.com` 인증서 재사용 (us-east-1) |
| Route 53 | `cdn.mum-mu.com` → CloudFront 알리아스 |

## 향후
- CloudFront Signed Cookies로 인증된 사용자만 접근 제한 가능
  - `mum-mu.com` 서버에서 `Domain=.mum-mu.com` Signed Cookie 발급
  - CloudFront가 서명 검증 후 서빙 (Lambda 없이 네이티브 처리)

## 문서 목차
| 문서 | 설명 |
|------|------|
| [.claude/docs/stack.md](.claude/docs/stack.md) | 기술 스택, sharp 빌드 방법, 배포 커맨드 |
| [.claude/docs/infra.md](.claude/docs/infra.md) | AWS 리소스 생성 순서, 설정값, 체크리스트 |
| [.claude/docs/roadmap.md](.claude/docs/roadmap.md) | 예정 작업 목록 |
