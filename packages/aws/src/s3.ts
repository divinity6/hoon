import { ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// S3 버킷은 서울 리전 — CloudFront OAC로만 접근 가능 (퍼블릭 액세스 차단)
const client = new S3Client({ region: "ap-northeast-2" });

const BUCKET = "mummu-cdn-prod";
const CDN_BASE_URL = "https://cdn.mum-mu.com";
const EXPIRES_IN = 60 * 5; // 5분 — 업로드 완료에 충분하되 URL 노출 위험 최소화

/**
 * S3 Presigned URL 발급
 *
 * 브라우저가 AWS 키 없이 S3에 직접 PUT 업로드할 수 있도록 서명된 임시 URL을 생성한다.
 * 파일이 서버를 경유하지 않아 서버 부하가 없고, URL 만료 후 자동으로 업로드 불가.
 *
 * @param key S3 오브젝트 키 (예: uploads/1234-abc.jpg)
 * @param contentType 파일 MIME 타입 (예: image/jpeg)
 * @returns presignedUrl — 브라우저가 PUT 요청에 사용할 서명 URL
 *          cdnUrl — 업로드 완료 후 CloudFront를 통해 접근할 URL
 */
export const getPresignedUploadUrl = async (key: string, contentType: string) => {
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
};

/**
 * 업로드된 이미지 목록 조회
 *
 * uploads/ 프리픽스 하위 객체를 최신순으로 반환한다.
 * 최대 1000개 (ListObjectsV2 기본 제한) — 페이지네이션 필요 시 ContinuationToken 사용.
 *
 * @returns S3 키와 CDN URL 쌍의 배열 (최신 업로드 순)
 */
export const listUploadedImages = async (): Promise<{ key: string; cdnUrl: string }[]> => {
  const command = new ListObjectsV2Command({
    Bucket: BUCKET,
    Prefix: "uploads/",
  });

  const response = await client.send(command);

  return (response.Contents ?? [])
    .filter((obj) => obj.Key !== undefined)
    .sort((a, b) => (b.LastModified?.getTime() ?? 0) - (a.LastModified?.getTime() ?? 0))
    .map((obj) => ({
      key: obj.Key!,
      cdnUrl: `${CDN_BASE_URL}/${obj.Key}`,
    }));
};
