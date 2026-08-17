# @hoon/aws

AWS SDK 유틸 패키지. CloudFront, S3, SES 등 AWS 서비스 관련 유틸 모음.

## 현재 유틸

### `invalidateCloudFrontCache(distributionId, paths?)` — CloudFront 캐시 무효화
- `distributionId`: CloudFront 배포 ID (현재: `E5UQ18FPDEGMT`)
- `paths`: 무효화할 경로 (기본: `["/*"]`)
- 파일: `src/cloudfront.ts`

### `getPresignedUploadUrl(key, contentType)` — S3 Presigned URL 발급
- S3에 직접 업로드하기 위한 임시 서명 URL 생성 (유효시간 5분)
- `key`: S3 오브젝트 키 (예: `uploads/1234-abc.jpg`)
- `contentType`: 파일 MIME 타입 (예: `image/jpeg`)
- 반환: `{ presignedUrl, cdnUrl }` — presignedUrl로 PUT 업로드 후 cdnUrl로 CDN 접근
- 버킷: `mummu-cdn-prod`, CDN: `https://cdn.mum-mu.com`
- 파일: `src/s3.ts`

## 유틸 추가 방법
1. `src/<service>.ts` 작성 (`@aws-sdk/client-<service>` 설치 필요)
2. `src/index.ts` 에 export 추가
3. `package.json` dependencies에 SDK 패키지 추가

## 주의사항
- tsconfig: `moduleResolution: "node16"`, `module: "node16"` 명시 (AWS SDK 타입 호환용)
- `private: true` — CodeArtifact publish 대상 아님

## 빌드·테스트
- `pnpm build` → tsup으로 `dist/` 생성
- `pnpm test` → Vitest — 현재 전부 `test.todo` (AWS SDK 실호출이라 단위 테스트 불가, aws-sdk-client-mock 도입 시 작성. decisions.md 참고)
