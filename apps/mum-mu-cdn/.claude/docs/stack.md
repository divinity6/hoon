# mum-mu-cdn 기술 스택

## 핵심 스택
- Runtime: Node.js 22.x (Lambda@Edge)
- 이미지 처리: sharp
- 스토리지: S3
- CDN: CloudFront (Lambda@Edge 연동)
- 배포 리전: us-east-1 (Lambda@Edge 요건)

## sharp 빌드
Lambda@Edge 실행 환경은 Amazon Linux이므로 로컬 macOS에서 설치한 sharp 사용 불가.
반드시 Docker로 Amazon Linux 환경에서 빌드해야 함:

```bash
# node_modules 초기화 후 빌드 (node_modules 가 있으면 삭제 후 실행)
rm -rf node_modules package-lock.json
# --platform linux/amd64 필수 — M1/M2 Mac에서 생략하면 arm64 바이너리가 설치되어 Lambda에서 실패
docker run --rm --platform linux/amd64 --entrypoint npm -v $(pwd):/var/task public.ecr.aws/lambda/nodejs:20 install --prefix /var/task
```

> GitHub Actions(Ubuntu)에서는 Docker 불필요 — 둘 다 Linux x86_64이기 때문

## Lambda@Edge 트리거
| 트리거 | 역할 | 메모리 | 제한시간 |
|--------|------|--------|---------|
| Viewer Request | 파라미터 파싱, 캐시 키 정규화 | 128MB | 5초 |
| Origin Response | sharp 리사이징 실행 | 512MB | 30초 |

## 배포 커맨드
```bash
# origin-response: sharp Amazon Linux 빌드
cd apps/mum-mu-cdn/src/origin-response
rm -rf node_modules package-lock.json
docker run --rm --platform linux/amd64 --entrypoint npm -v $(pwd):/var/task public.ecr.aws/lambda/nodejs:20 install --prefix /var/task
zip -r ../origin-response.zip .

# viewer-request: 의존성 없음, 바로 zip
cd apps/mum-mu-cdn/src/viewer-request
zip -r ../viewer-request.zip .

# Lambda 코드 업데이트 (us-east-1)
aws lambda update-function-code --function-name mum-mu-cdn-origin-response --zip-file fileb://origin-response.zip --region us-east-1
aws lambda update-function-code --function-name mum-mu-cdn-viewer-request --zip-file fileb://viewer-request.zip --region us-east-1

# 버전 발행
aws lambda publish-version --function-name mum-mu-cdn-origin-response --region us-east-1
aws lambda publish-version --function-name mum-mu-cdn-viewer-request --region us-east-1
```

## CloudFront 캐시 설정
- Cache Key에 `w`, `h`, `q`, `f`, `t` 쿼리 파라미터 포함
- 파라미터 조합별로 개별 캐싱
