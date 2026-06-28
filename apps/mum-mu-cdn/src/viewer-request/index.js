"use strict";

/**
 * Lambda@Edge — Viewer Request
 *
 * CloudFront가 캐시를 확인하기 전에 실행됨. 모든 요청마다 실행.
 *
 * 역할:
 * 1. 쿼리 파라미터 정규화 (알파벳 순 정렬)
 *    → ?w=300&h=200 과 ?h=200&w=300 을 동일한 캐시 키로 통일
 * 2. 허용된 값만 통과 (포맷, fit 타입)
 * 3. 최대 크기 제한 (MAX_DIMENSION) 및 quality 범위 보정
 *
 * 지원 파라미터:
 * - w : width (px, 최대 3000)
 * - h : height (px, 최대 3000)
 * - q : quality (1~100, 기본값 80)
 * - f : format (jpeg, jpg, png, webp)
 * - t : fit type (contain, cover, fill, inside, outside)
 */

const ALLOWED_FORMATS = new Set(["jpeg", "jpg", "png", "webp"]);
const ALLOWED_FIT_TYPES = new Set(["contain", "cover", "fill", "inside", "outside"]);
const MAX_DIMENSION = 3000; // 최대 이미지 픽셀크기(px)
const DEFAULT_QUALITY = 80;

exports.handler = (event, _, callback) => {
  const request = event.Records[0].cf.request;
  const params = new URLSearchParams(request.querystring);

  if (!params.get("w") && !params.get("h") && !params.get("f") && !params.get("t")) {
    return callback(null, request);
  }

  const w = Math.min(parseInt(params.get("w"), 10) || 0, MAX_DIMENSION) || null;
  const h = Math.min(parseInt(params.get("h"), 10) || 0, MAX_DIMENSION) || null;
  const q = Math.min(Math.max(parseInt(params.get("q"), 10) || DEFAULT_QUALITY, 1), 100);
  const f = ALLOWED_FORMATS.has(params.get("f")) ? params.get("f") : null;
  const t = ALLOWED_FIT_TYPES.has(params.get("t")) ? params.get("t") : null;

  // 알파벳 순 정렬로 캐시 키 일관성 보장
  // ?w=300&h=200 과 ?h=200&w=300 이 동일한 캐시 엔트리를 가리키도록
  const normalized = new URLSearchParams();
  if (f) {
    normalized.set("f", f);
  }
  if (h) {
    normalized.set("h", String(h));
  }
  normalized.set("q", String(q));
  if (t) {
    normalized.set("t", t);
  }
  if (w) {
    normalized.set("w", String(w));
  }

  request.querystring = normalized.toString();
  return callback(null, request);
};
