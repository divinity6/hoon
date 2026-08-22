import { describe, expect, it } from "vitest";
import { formatAxisTime, formatBytes, formatSeconds } from "./format";

describe("formatSeconds", () => {
  it("1초 이상은 초 단위 소수 2자리", () => {
    expect(formatSeconds(23.141)).toBe("23.14s");
    expect(formatSeconds(1)).toBe("1.00s");
  });

  it("1초 미만은 ms 반올림, 1ms 미만은 소수 2자리", () => {
    expect(formatSeconds(0.2196)).toBe("220ms");
    expect(formatSeconds(0.0004)).toBe("0.40ms");
    expect(formatSeconds(0)).toBe("0ms");
  });
});

describe("formatBytes", () => {
  it("크기 단위를 구분한다", () => {
    expect(formatBytes(512)).toBe("512B");
    expect(formatBytes(2048)).toBe("2.0KB");
    expect(formatBytes(7.4 * 1024 * 1024)).toBe("7.4MB");
  });
});

describe("formatAxisTime", () => {
  it("축 라벨용 소수 1자리 초", () => {
    expect(formatAxisTime(14.96)).toBe("15.0s");
  });
});
