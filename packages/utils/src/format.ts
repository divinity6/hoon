/**
 * Intl.DateTimeFormat으로 날짜를 로케일 형식 문자열로 변환한다.
 *
 * @param date - 포맷할 날짜 (Date 객체 또는 파싱 가능한 문자열)
 * @param locale - BCP 47 로케일 (기본: ko-KR)
 * @returns 로케일 형식의 날짜 문자열 (예: "2026년 7월 4일")
 */
export const formatDate = (date: Date | string, locale = "ko-KR"): string => {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
};
