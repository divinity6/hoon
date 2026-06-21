import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const client = new S3Client({ region: "ap-northeast-2" });

const BUCKET = "mummu-cdn-prod";
const CDN_BASE_URL = "https://cdn.mum-mu.com";
const EXPIRES_IN = 60 * 5; // 5분

export async function getPresignedUploadUrl(key: string, contentType: string) {
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  });

  const presignedUrl = await getSignedUrl(client, command, {
    expiresIn: EXPIRES_IN,
  });

  return {
    presignedUrl,
    cdnUrl: `${CDN_BASE_URL}/${key}`,
  };
}
