"use strict";

/**
 * Lambda@Edge — Origin Response
 *
 * CloudFront가 S3에서 원본 이미지를 받아온 뒤 실행됨. 캐시 미스일 때만 실행.
 *
 * 역할:
 * 1. S3에서 원본 이미지 직접 조회
 * 2. sharp로 리사이징 / 포맷 변환
 * 3. CloudFront 응답을 리사이징된 이미지로 교체
 * 4. Cache-Control 1년 설정 (캐시 히트율 극대화)
 *
 * 지원 파라미터 (Viewer Request에서 정규화된 값):
 * - w : width (px)
 * - h : height (px)
 * - q : quality (1~100)
 * - f : format (jpeg, jpg, png, webp)
 * - t : fit type (contain, cover, fill, inside, outside)
 *
 * 에러 발생 시 원본 응답 그대로 반환 (CloudFront 503 방지)
 */

const sharp = require("sharp");
const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");

// Lambda@Edge는 us-east-1에서 실행되지만 S3는 실제 버킷 리전으로 지정
const s3 = new S3Client({ region: "ap-northeast-2" });

const BUCKET = "mummu-cdn-prod";
const DEFAULT_QUALITY = 80;
const DEFAULT_FIT = "contain";
const MAX_DIMENSION = 3000;

exports.handler = async (event, _, callback) => {
  const { request, response } = event.Records[0].cf;
  const params = new URLSearchParams(request.querystring);

  if (!params.get("w") && !params.get("h") && !params.get("f") && !params.get("t")) {
    return callback(null, response);
  }

  const match = request.uri.match(/\/?(.*)\.(.*)$/);
  if (!match) {
    return callback(null, response);
  }

  const [, imageName, extension] = match;

  const width = Math.min(parseInt(params.get("w"), 10) || 0, MAX_DIMENSION) || null;
  const height = Math.min(parseInt(params.get("h"), 10) || 0, MAX_DIMENSION) || null;
  const quality = Math.min(Math.max(parseInt(params.get("q"), 10) || DEFAULT_QUALITY, 1), 100);
  const fit = params.get("t") || DEFAULT_FIT;

  const f = params.get("f");
  const format = (f === "jpg" ? "jpeg" : f) || extension;

  try {
    const command = new GetObjectCommand({
      Bucket: BUCKET,
      Key: decodeURI(`${imageName}.${extension}`),
    });
    const s3Object = await s3.send(command);

    const chunks = [];
    for await (const chunk of s3Object.Body) {
      chunks.push(chunk);
    }
    const bodyBuffer = Buffer.concat(chunks);

    const buffer = await sharp(bodyBuffer)
      .rotate()
      .resize(width, height, { fit })
      .toFormat(format, { quality })
      .toBuffer();

    const contentType = format === "jpeg" ? "image/jpeg" : `image/${format}`;
    const baseName = imageName.split("/").pop();
    const ext = format === "jpeg" ? "jpg" : format;

    response.status = "200";
    response.body = buffer.toString("base64");
    response.bodyEncoding = "base64";
    response.headers["content-type"] = [{ key: "Content-Type", value: contentType }];
    response.headers["cache-control"] = [
      { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
    ];
    response.headers["content-disposition"] = [
      { key: "Content-Disposition", value: `inline; filename="${baseName}.${ext}"` },
    ];

    return callback(null, response);
  } catch (error) {
    console.error("Image resize error:", error);
    return callback(null, response);
  }
};
