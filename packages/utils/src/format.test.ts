import { describe, expect, it } from "vitest";
import { formatDate } from "./format";

describe("formatDate", () => {
  it("기본 로케일(ko-KR)로 포맷한다", () => {
    expect(formatDate("2026-07-04")).toBe("2026년 7월 4일");
  });

  it("Date 객체 입력을 지원한다", () => {
    expect(formatDate(new Date(2026, 0, 15))).toBe("2026년 1월 15일");
  });

  it("로케일을 지정할 수 있다", () => {
    expect(formatDate("2026-07-04", "en-US")).toBe("July 4, 2026");
  });
});
