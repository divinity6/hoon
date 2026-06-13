# @hoon/aws

AWS SDK 유틸 패키지. CloudFront, S3, SES 등 AWS 서비스 관련 유틸 모음.

## 현재 유틸
- `invalidateCloudFrontCache(distributionId, paths?)` — CloudFront 캐시 무효화
  - `distributionId`: CloudFront 배포 ID (현재: `E5UQ18FPDEGMT`)
  - `paths`: 무효화할 경로 (기본: `["/*"]`)

## 유틸 추가 방법
1. `src/<service>.ts` 작성 (`@aws-sdk/client-<service>` 설치 필요)
2. `src/index.ts` 에 export 추가
3. `package.json` dependencies에 SDK 패키지 추가

## 주의사항
- IntelliJ에서 AWS SDK 타입 에러 표시될 수 있으나 `tsc --noEmit` 통과 (IDE false positive)
- tsconfig: `library.json` 사용 (react-library 아님)
- `private: true` — CodeArtifact publish 대상 아님

## 빌드
- `pnpm build` → tsup으로 `dist/` 생성
