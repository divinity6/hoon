import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * clsx로 조건부 클래스를 조합한 뒤 tailwind-merge로 중복 Tailwind 클래스를 병합한다.
 *
 * @param inputs - 클래스 값 목록 (문자열, 객체, 배열 등 clsx가 허용하는 형태)
 * @returns 병합된 클래스 문자열
 */
export const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs));
};
