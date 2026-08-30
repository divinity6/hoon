import type { SVGProps } from "react";
import { BRAND_MARK_PATH, BRAND_MARK_VIEWBOX } from "../_constants/brandMark";

/**
 * mum-mu "M" 마크 인라인 SVG.
 * currentColor로 칠하므로 부모의 text 색을 따른다 (파일 요청 없음).
 */
export function BrandMark({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox={`0 0 ${BRAND_MARK_VIEWBOX.width} ${BRAND_MARK_VIEWBOX.height}`}
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d={BRAND_MARK_PATH} />
    </svg>
  );
}
