import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("조건부 클래스를 조합하고 falsy 값을 걸러낸다", () => {
    expect(cn("a", false && "b", undefined, "c")).toBe("a c");
  });

  it("겹치는 Tailwind 클래스는 뒤의 값이 이긴다", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("text-sm text-red-500", "text-blue-500")).toBe("text-sm text-blue-500");
  });

  it("객체·배열 형태 입력을 지원한다", () => {
    expect(cn(["a", { b: true, c: false }])).toBe("a b");
  });
});
