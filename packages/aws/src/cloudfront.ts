import {CloudFrontClient, CreateInvalidationCommand} from "@aws-sdk/client-cloudfront";

const client = new CloudFrontClient({region: "us-east-1"});

export async function invalidateCloudFrontCache(distributionId: string, paths: string[] = ["/*"]) {
  await client.send(
    new CreateInvalidationCommand({
      DistributionId: distributionId,
      InvalidationBatch: {
        Paths: {Quantity: paths.length, Items: paths},
        CallerReference: Date.now().toString(),
      },
    }),
  );
}
