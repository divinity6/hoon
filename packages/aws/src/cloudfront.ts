import { CloudFrontClient, CreateInvalidationCommand } from "@aws-sdk/client-cloudfront";

// Lambda@Edge 요건으로 CloudFront는 반드시 us-east-1
const client = new CloudFrontClient({ region: "us-east-1" });

/**
 * CloudFront 캐시 무효화 요청
 *
 * 배포 후 엣지 캐시를 즉시 갱신할 때 사용한다.
 * CallerReference는 중복 요청 방지용 고유값으로 타임스탬프를 사용.
 *
 * @param distributionId CloudFront 배포 ID (예: E5UQ18FPDEGMT)
 * @param paths 무효화할 경로 목록 (기본값: ["/*"] — 전체 무효화)
 */
export async function invalidateCloudFrontCache(distributionId: string, paths: string[] = ["/*"]) {
  await client.send(
    new CreateInvalidationCommand({
      DistributionId: distributionId,
      InvalidationBatch: {
        Paths: { Quantity: paths.length, Items: paths },
        CallerReference: Date.now().toString(),
      },
    }),
  );
}
