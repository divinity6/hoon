# mum-mu-image 기술 스택

## 핵심 스택
- Runtime: Node.js 20.x (Lambda@Edge)
- 이미지 처리: sharp
- 스토리지: S3
- CDN: CloudFront (Lambda@Edge 연동)
- 배포 리전: us-east-1 (Lambda@Edge 요건)

## sharp 빌드
Lambda@Edge 실행 환경은 Amazon Linux이므로 로컬 macOS에서 설치한 sharp 사용 불가.
반드시 Docker로 빌드:

```bash
docker run --rm -v $(pwd):/var/task \
  public.ecr.aws/lambda/nodejs20.x \
  npm install --prefix /var/task
```

## Lambda@Edge 트리거
| 트리거 | 역할 | 메모리 | 제한시간 |
|--------|------|--------|---------|
| Viewer Request | 파라미터 파싱, 캐시 키 정규화 | 128MB | 5초 |
| Origin Response | sharp 리사이징 실행 | 최대 10GB | 30초 |

## 배포 커맨드 (구현 후 확정 예정)
```bash
# sharp Amazon Linux 빌드
docker run --rm -v $(pwd):/var/task \
  public.ecr.aws/lambda/nodejs20.x \
  npm install --prefix /var/task

# Lambda zip 패키징
zip -r function.zip src/ node_modules/ package.json

# Lambda 배포 (us-east-1)
aws lambda update-function-code \
  --function-name mum-mu-image-origin-response \
  --zip-file fileb://function.zip \
  --region us-east-1
```

## CloudFront 캐시 설정
- Cache Key에 `w`, `h`, `q`, `f` 쿼리 파라미터 포함
- 파라미터 조합별로 개별 캐싱
