# mum-mu-cdn 로드맵

## 예정

### Lambda Concurrency 제한
- Reserved concurrency 설정 (예: 10) + CloudFront 커스텀 에러 응답으로 원본 이미지 fallback
- 부하테스트 후 적절한 값 결정
- 설정 위치: Lambda 콘솔 → 함수 → Configuration → Concurrency

### CloudFront Signed Cookies 인증
- `mum-mu.com` 서버에서 `Domain=.mum-mu.com` Signed Cookie 발급
- CloudFront가 서명 검증 후 서빙 (Lambda 없이 네이티브 처리)
- 인증된 사용자만 CDN 접근 허용 가능
