import { describe, expect, it } from "vitest";
import { formatAxisTime, formatBytes, formatInstant, formatSeconds } from "./format";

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

describe("formatInstant", () => {
  it("구간 폭이 넓을수록 자릿수를 줄이고, 좁으면 소수 4자리까지 늘린다", () => {
    expect(formatInstant(147.918, 200)).toBe("148s");
    expect(formatInstant(147.918, 31.7)).toBe("147.9s");
    expect(formatInstant(147.918, 2.6)).toBe("147.92s");
    expect(formatInstant(5.00123, 0.02)).toBe("5.0012s");
  });
});

describe("formatAxisTime", () => {
  it("기본(눈금 0.1s)은 소수 1자리 초", () => {
    expect(formatAxisTime(14.96)).toBe("15.0s");
  });

  it("눈금 간격에 따라 자릿수가 달라지고 10ms 미만은 ms 표기", () => {
    expect(formatAxisTime(12, 2)).toBe("12s");
    expect(formatAxisTime(1.234, 0.01)).toBe("1.23s");
    expect(formatAxisTime(1.234, 0.005)).toBe("1234ms");
    expect(formatAxisTime(1.2345, 0.0005)).toBe("1234.5ms");
  });
});
